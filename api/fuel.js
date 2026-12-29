import { prisma } from './prisma.js';
import { readObjectBody, respond } from './http.js';

export const fuelRoute = /^\/api\/bensin(?:\/(\d+))?(?:\/(cancel|reimburse))?$/;

const MAX_IMAGE_LENGTH = 1400000;
const IMAGE_DATA_URL_REGEX = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

const fuelRelations = {
  driver: {
    select: { id: true, username: true, role: true, gambar: true, createdAt: true },
  },
  vehicle: {
    select: {
      id: true,
      merek: true,
      platNomor: true,
      status: true,
      driverId: true,
      gambar: true,
      createdAt: true,
    },
  },
};

function positiveInteger(value) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function isValidReceiptImage(image) {
  return (
    typeof image === 'string'
    && image.length > 0
    && image.length <= MAX_IMAGE_LENGTH
    && IMAGE_DATA_URL_REGEX.test(image)
  );
}

function parseStoredFuelMedia(rawGambar) {
  if (!rawGambar || typeof rawGambar !== 'string') {
    return {
      gambar: null,
      bukti_reimburse: null,
      bank: '',
      no_rekening: '',
    };
  }

  if (rawGambar.startsWith('data:image/')) {
    return {
      gambar: rawGambar,
      bukti_reimburse: null,
      bank: '',
      no_rekening: '',
    };
  }

  if (rawGambar.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawGambar);
      if (parsed && parsed.__fuelPayload === 1) {
        return {
          gambar: typeof parsed.gambar === 'string' ? parsed.gambar : null,
          bukti_reimburse: typeof parsed.bukti_reimburse === 'string' ? parsed.bukti_reimburse : null,
          bank: typeof parsed.bank === 'string' ? parsed.bank : '',
          no_rekening: typeof parsed.no_rekening === 'string' ? parsed.no_rekening : '',
        };
      }
    } catch {
      // Fallback below for non-JSON strings
    }
  }

  return {
    gambar: null,
    bukti_reimburse: null,
    bank: '',
    no_rekening: '',
  };
}

function serializeStoredFuelMedia({ gambar, bukti_reimburse, bank, no_rekening }) {
  const cleanBank = typeof bank === 'string' ? bank.trim().slice(0, 40) : '';
  const cleanRek = typeof no_rekening === 'string' ? no_rekening.trim().slice(0, 40) : '';
  if (!bukti_reimburse && !cleanBank && !cleanRek) {
    return gambar || null;
  }
  return JSON.stringify({
    __fuelPayload: 1,
    gambar: gambar || null,
    bukti_reimburse: bukti_reimburse || null,
    bank: cleanBank,
    no_rekening: cleanRek,
  });
}

function serializeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    gambar: user.gambar,
    created_at: user.createdAt.toISOString(),
  };
}

function serializeVehicle(vehicle) {
  if (!vehicle) return null;
  return {
    id: vehicle.id,
    merek: vehicle.merek,
    plat_nomor: vehicle.platNomor,
    status: vehicle.status,
    driver_id: vehicle.driverId,
    gambar: vehicle.gambar,
    created_at: vehicle.createdAt.toISOString(),
  };
}

function serializeFuelReceipt(receipt) {
  const media = parseStoredFuelMedia(receipt.gambar);
  return {
    id: receipt.id,
    driver_id: receipt.driverId,
    kendaraan_id: receipt.vehicleId,
    nominal: receipt.nominal,
    gambar: media.gambar,
    bukti_reimburse: media.bukti_reimburse,
    bank: media.bank,
    no_rekening: media.no_rekening,
    status: receipt.status,
    created_at: receipt.createdAt.toISOString(),
    driver: serializeUser(receipt.driver),
    kendaraan: serializeVehicle(receipt.vehicle),
  };
}

export async function handleFuelRequest(request, response, url, _database, match) {
  const [, id, action] = match;

  if (request.method === 'GET' && !id && !action) {
    const isAdmin = request.auth?.role === 'Admin';
    const driverIdParam = url.searchParams.get('driver_id');
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();

    if (!isAdmin && driverIdParam === null) {
      respond(response, 400, { message: 'driver_id wajib diisi' });
      return;
    }

    const driverId = driverIdParam === null ? null : positiveInteger(driverIdParam);
    if (driverIdParam !== null && driverId === null) {
      respond(response, 400, { message: 'driver_id tidak valid' });
      return;
    }

    const where = {};
    if (driverId !== null) where.driverId = driverId;

    const receipts = await prisma.fuelReceipt.findMany({
      where,
      include: fuelRelations,
      orderBy: { createdAt: 'desc' },
    });

    const serialized = receipts.map(serializeFuelReceipt);
    const filtered = search
      ? serialized.filter((item) => (
        (item.driver?.username || '').toLowerCase().includes(search)
        || (item.bank || '').toLowerCase().includes(search)
        || (item.no_rekening || '').toLowerCase().includes(search)
        || (item.kendaraan?.merek || '').toLowerCase().includes(search)
        || (item.kendaraan?.plat_nomor || '').toLowerCase().includes(search)
        || (item.status || '').toLowerCase().includes(search)
        || String(item.nominal).includes(search)
      ))
      : serialized;

    respond(response, 200, filtered);
    return;
  }

  if (request.method === 'POST' && !id && !action) {
    const payload = await readObjectBody(request);
    const driverId = positiveInteger(payload.driver_id);
    const vehicleId = positiveInteger(payload.kendaraan_id);
    const nominal = Number(payload.nominal);
    const bank = typeof payload.bank === 'string' ? payload.bank.trim() : '';
    const noRekening = typeof payload.no_rekening === 'string' ? payload.no_rekening.trim() : '';

    if (driverId === null
      || !await prisma.user.findFirst({
        where: { id: driverId, role: 'Driver' },
        select: { id: true },
      })) {
      respond(response, 400, { message: 'Driver tidak ditemukan' });
      return;
    }
    if (vehicleId === null
      || !await prisma.vehicle.findFirst({
        where: { id: vehicleId, driverId },
        select: { id: true },
      })) {
      respond(response, 400, { message: 'Kendaraan tidak ditemukan atau bukan milik driver ini' });
      return;
    }
    if (!Number.isSafeInteger(nominal) || nominal < 10000 || nominal > 5000000) {
      respond(response, 400, { message: 'Nominal harus antara Rp 10.000 dan Rp 5.000.000' });
      return;
    }
    if (!isValidReceiptImage(payload.gambar)) {
      respond(response, 400, { message: 'Bukti resi bensin wajib diunggah (JPEG, PNG, atau WebP)' });
      return;
    }

    const storedMedia = serializeStoredFuelMedia({
      gambar: payload.gambar,
      bukti_reimburse: null,
      bank,
      no_rekening: noRekening,
    });

    const receipt = await prisma.fuelReceipt.create({
      data: {
        driverId,
        vehicleId,
        nominal,
        gambar: storedMedia,
        status: 'Pending',
      },
      include: fuelRelations,
    });
    respond(response, 201, serializeFuelReceipt(receipt));
    return;
  }

  const receiptId = positiveInteger(id);
  const receipt = receiptId === null
    ? null
    : await prisma.fuelReceipt.findUnique({
      where: { id: receiptId },
      include: fuelRelations,
    });
  if (!receipt) {
    respond(response, 404, { message: 'Struk bensin tidak ditemukan' });
    return;
  }

  if (request.method === 'PATCH' && action === 'cancel') {
    const driverId = positiveInteger(url.searchParams.get('driver_id'));
    if (driverId === null || receipt.driverId !== driverId) {
      respond(response, 403, { message: 'Tidak dapat membatalkan struk milik driver lain' });
      return;
    }
    if (receipt.status !== 'Pending') {
      respond(response, 409, { message: 'Hanya struk berstatus Pending yang dapat dibatalkan' });
      return;
    }

    const result = await prisma.fuelReceipt.updateMany({
      where: { id: receipt.id, driverId, status: 'Pending' },
      data: { status: 'Cancelled' },
    });
    if (result.count === 0) {
      respond(response, 409, { message: 'Hanya struk berstatus Pending yang dapat dibatalkan' });
      return;
    }

    const updatedReceipt = await prisma.fuelReceipt.findUnique({
      where: { id: receipt.id },
      include: fuelRelations,
    });
    respond(response, 200, serializeFuelReceipt(updatedReceipt));
    return;
  }

  if (request.method === 'PATCH' && action === 'reimburse') {
    if (request.auth && request.auth.role !== 'Admin') {
      respond(response, 403, { message: 'Hanya Admin yang dapat memproses reimburse bensin' });
      return;
    }
    if (receipt.status !== 'Pending') {
      respond(response, 409, { message: 'Hanya pengajuan berstatus Pending yang dapat di-reimburse' });
      return;
    }

    const payload = await readObjectBody(request);
    if (!isValidReceiptImage(payload.bukti_reimburse)) {
      respond(response, 400, { message: 'Bukti transfer reimburse wajib diunggah (JPEG, PNG, atau WebP)' });
      return;
    }

    const existingMedia = parseStoredFuelMedia(receipt.gambar);
    const updatedMedia = serializeStoredFuelMedia({
      ...existingMedia,
      bukti_reimburse: payload.bukti_reimburse,
    });

    const result = await prisma.fuelReceipt.updateMany({
      where: { id: receipt.id, status: 'Pending' },
      data: {
        gambar: updatedMedia,
        status: 'Selesai',
      },
    });
    if (result.count === 0) {
      respond(response, 409, { message: 'Status pengajuan telah berubah, silakan muat ulang' });
      return;
    }

    const updatedReceipt = await prisma.fuelReceipt.findUnique({
      where: { id: receipt.id },
      include: fuelRelations,
    });
    respond(response, 200, serializeFuelReceipt(updatedReceipt));
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
