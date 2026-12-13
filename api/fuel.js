import { prisma } from './prisma.js';
import { readObjectBody, respond } from './http.js';

export const fuelRoute = /^\/api\/bensin(?:\/(\d+))?(?:\/(cancel))?$/;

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
  return {
    id: receipt.id,
    driver_id: receipt.driverId,
    kendaraan_id: receipt.vehicleId,
    nominal: receipt.nominal,
    gambar: receipt.gambar,
    status: receipt.status,
    created_at: receipt.createdAt.toISOString(),
    driver: serializeUser(receipt.driver),
    kendaraan: serializeVehicle(receipt.vehicle),
  };
}

function isValidReceiptImage(image) {
  return image == null || (
    typeof image === 'string'
    && image.length <= 1400000
    && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(image)
  );
}

export async function handleFuelRequest(request, response, url, _database, match) {
  const [, id, action] = match;

  if (request.method === 'GET' && !id && !action) {
    const driverId = positiveInteger(url.searchParams.get('driver_id'));
    if (driverId === null) {
      respond(response, 400, { message: 'driver_id wajib diisi' });
      return;
    }

    const receipts = await prisma.fuelReceipt.findMany({
      where: { driverId },
      include: fuelRelations,
      orderBy: { createdAt: 'desc' },
    });
    respond(response, 200, receipts.map(serializeFuelReceipt));
    return;
  }

  if (request.method === 'POST' && !id && !action) {
    const payload = await readObjectBody(request);
    const driverId = positiveInteger(payload.driver_id);
    const vehicleId = positiveInteger(payload.kendaraan_id);
    const nominal = Number(payload.nominal);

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
      respond(response, 400, { message: 'Foto struk harus berupa gambar JPEG, PNG, atau WebP' });
      return;
    }

    const receipt = await prisma.fuelReceipt.create({
      data: {
        driverId,
        vehicleId,
        nominal,
        gambar: payload.gambar || null,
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

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
