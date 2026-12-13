import { readObjectBody, respond } from './http.js';
import { prisma } from './prisma.js';
import { parseDto, towingCreateDto } from './dto.js';

export const towingRoute = /^\/api\/towing(?:\/(\d+))?(?:\/(cancel))?$/;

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
  return {
    id: towing.id,
    driver_id: towing.driverId,
    kendaraan_id: towing.vehicleId,
    lokasi: towing.lokasi,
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
    const driverId = positiveInteger(url.searchParams.get('driver_id'));
    if (driverId === null) {
      respond(response, 400, { message: 'driver_id wajib diisi' });
      return;
    }

    const towingRequests = await prisma.towingRequest.findMany({
      where: { driverId },
      include: towingRelations,
      orderBy: { createdAt: 'desc' },
    });
    respond(response, 200, towingRequests.map(serializeTowingRequest));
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

    const towing = await prisma.towingRequest.create({
      data: {
        driverId,
        vehicleId,
        lokasi: payload.lokasi,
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

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
