import { readObjectBody, respond } from './http.js';
import { prisma } from './prisma.js';
import { parseDto, towingCreateDto, towingStatusDto } from './dto.js';

export const towingRoute = /^\/api\/towing(?:\/(\d+))?(?:\/(cancel|status))?$/;

const COORD_SUFFIX_REGEX = /\s*\((-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)\)\s*$/;

const towingRelations = {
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

function isValidCoordinatePair(latitude, longitude) {
  return (
    typeof latitude === 'number'
    && typeof longitude === 'number'
    && Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180
  );
}

function formatLocationWithCoords(lokasi, latitude, longitude) {
  const cleanLocation = lokasi.replace(COORD_SUFFIX_REGEX, '').trim();
  if (!isValidCoordinatePair(latitude, longitude)) {
    return cleanLocation;
  }
  const suffix = ` (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;
  const maxBaseLength = Math.max(0, 300 - suffix.length);
  const base = cleanLocation.length > maxBaseLength
    ? cleanLocation.slice(0, maxBaseLength).trim()
    : cleanLocation;
  return `${base}${suffix}`;
}

function extractLocationParts(rawLokasi) {
  const text = typeof rawLokasi === 'string' ? rawLokasi : '';
  const match = text.match(COORD_SUFFIX_REGEX);
  if (!match) {
    return { lokasi: text, latitude: null, longitude: null };
  }
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (!isValidCoordinatePair(latitude, longitude)) {
    return { lokasi: text, latitude: null, longitude: null };
  }
  const cleaned = text.replace(COORD_SUFFIX_REGEX, '').trim();
  return {
    lokasi: cleaned || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
    latitude,
    longitude,
  };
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

function serializeTowingRequest(towing) {
  const { lokasi, latitude, longitude } = extractLocationParts(towing.lokasi);
  return {
    id: towing.id,
    driver_id: towing.driverId,
    kendaraan_id: towing.vehicleId,
    lokasi,
    latitude,
    longitude,
    catatan: towing.catatan,
    status: towing.status,
    created_at: towing.createdAt.toISOString(),
    driver: serializeUser(towing.driver),
    kendaraan: serializeVehicle(towing.vehicle),
  };
}

export async function handleTowingRequest(request, response, url, _database, match) {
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

    const towingRequests = await prisma.towingRequest.findMany({
      where,
      include: towingRelations,
      orderBy: { createdAt: 'desc' },
    });

    const serialized = towingRequests.map(serializeTowingRequest);
    const filtered = search
      ? serialized.filter((item) => (
        String(item.id).includes(search)
        || (item.lokasi || '').toLowerCase().includes(search)
        || (item.catatan || '').toLowerCase().includes(search)
        || (item.status || '').toLowerCase().includes(search)
        || (item.driver?.username || '').toLowerCase().includes(search)
        || (item.kendaraan?.merek || '').toLowerCase().includes(search)
        || (item.kendaraan?.plat_nomor || '').toLowerCase().includes(search)
      ))
      : serialized;

    respond(response, 200, filtered);
    return;
  }

  if (request.method === 'POST' && !id && !action) {
    const payload = parseDto(towingCreateDto, await readObjectBody(request));
    const driverId = positiveInteger(payload.driver_id);
    const vehicleId = positiveInteger(payload.kendaraan_id);
    const driver = driverId === null
      ? null
      : await prisma.user.findFirst({
        where: { id: driverId, role: 'Driver' },
        select: { id: true },
      });
    if (!driver) {
      respond(response, 400, { message: 'Driver tidak ditemukan' });
      return;
    }
    const vehicle = vehicleId === null
      ? null
      : await prisma.vehicle.findFirst({
        where: { id: vehicleId, driverId },
        select: { id: true },
      });
    if (!vehicle) {
      respond(response, 400, { message: 'Kendaraan tidak ditemukan atau bukan milik driver ini' });
      return;
    }

    const hasOneCoord = (payload.latitude != null) !== (payload.longitude != null);
    if (hasOneCoord) {
      respond(response, 400, { message: 'Latitude dan longitude harus diisi bersamaan' });
      return;
    }

    const lokasiToStore = formatLocationWithCoords(
      payload.lokasi,
      payload.latitude ?? null,
      payload.longitude ?? null,
    );

    const towing = await prisma.towingRequest.create({
      data: {
        driverId,
        vehicleId,
        lokasi: lokasiToStore,
        catatan: payload.catatan,
        status: 'Pending',
      },
      include: towingRelations,
    });
    respond(response, 201, serializeTowingRequest(towing));
    return;
  }

  const towingId = positiveInteger(id);
  const towing = towingId === null
    ? null
    : await prisma.towingRequest.findUnique({
      where: { id: towingId },
      include: towingRelations,
    });
  if (!towing) {
    respond(response, 404, { message: 'Request towing tidak ditemukan' });
    return;
  }

  if (request.method === 'PATCH' && action === 'cancel') {
    const driverId = positiveInteger(url.searchParams.get('driver_id'));
    if (driverId === null || towing.driverId !== driverId) {
      respond(response, 403, { message: 'Tidak dapat membatalkan request towing milik driver lain' });
      return;
    }
    if (towing.status !== 'Pending') {
      respond(response, 409, { message: 'Hanya request berstatus Pending yang dapat dibatalkan' });
      return;
    }

    const result = await prisma.towingRequest.updateMany({
      where: { id: towing.id, driverId, status: 'Pending' },
      data: { status: 'Cancelled' },
    });
    if (result.count === 0) {
      respond(response, 409, { message: 'Hanya request berstatus Pending yang dapat dibatalkan' });
      return;
    }

    const updatedTowing = await prisma.towingRequest.findUnique({
      where: { id: towing.id },
      include: towingRelations,
    });
    respond(response, 200, serializeTowingRequest(updatedTowing));
    return;
  }

  if (request.method === 'PATCH' && action === 'status') {
    if (request.auth && request.auth.role !== 'Admin') {
      respond(response, 403, { message: 'Hanya Admin yang dapat memperbarui status towing' });
      return;
    }

    const payload = parseDto(towingStatusDto, await readObjectBody(request));
    if (towing.status === 'Cancelled') {
      respond(response, 409, { message: 'Tidak dapat mengubah status pengajuan yang sudah dibatalkan' });
      return;
    }
    if (towing.status === 'Selesai') {
      respond(response, 409, { message: 'Pengajuan towing sudah selesai' });
      return;
    }

    const nextAllowed = {
      Pending: 'Diproses',
      Diproses: 'Selesai',
    };
    if (nextAllowed[towing.status] !== payload.status) {
      respond(response, 409, {
        message: `Status ${towing.status} hanya dapat diubah ke ${nextAllowed[towing.status] || payload.status}`,
      });
      return;
    }

    const result = await prisma.towingRequest.updateMany({
      where: { id: towing.id, status: towing.status },
      data: { status: payload.status },
    });
    if (result.count === 0) {
      respond(response, 409, { message: 'Status towing telah berubah, silakan muat ulang' });
      return;
    }

    const updatedTowing = await prisma.towingRequest.findUnique({
      where: { id: towing.id },
      include: towingRelations,
    });
    respond(response, 200, serializeTowingRequest(updatedTowing));
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
