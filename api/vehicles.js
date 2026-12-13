import { prisma } from './prisma.js';
import { readObjectBody, respond } from './http.js';

export const vehicleRoute = /^\/api\/kendaraans(?:\/(\d+))?$/;

const vehicleInclude = {
  driver: { select: { id: true, username: true, role: true, gambar: true, createdAt: true } },
};

function serializeVehicle(vehicle) {
  return {
    id: vehicle.id,
    merek: vehicle.merek,
    plat_nomor: vehicle.platNomor,
    status: vehicle.status,
    driver_id: vehicle.driverId,
    gambar: vehicle.gambar,
    created_at: vehicle.createdAt.toISOString(),
    driver: vehicle.driver,
  };
}

async function validateVehicle(payload) {
  if (typeof payload.merek !== 'string' || !payload.merek.trim()
    || payload.merek.trim().length > 100
    || typeof payload.plat_nomor !== 'string' || !payload.plat_nomor.trim()
    || payload.plat_nomor.trim().length > 20) {
    return { error: 'Merek wajib diisi (maksimal 100 karakter) dan plat nomor wajib diisi (maksimal 20 karakter)' };
  }

  const driverId = payload.driver_id ? Number(payload.driver_id) : null;
  if (driverId !== null) {
    if (!Number.isInteger(driverId) || driverId < 1) {
      return { error: 'Driver tidak ditemukan' };
    }
    const driver = await prisma.user.findFirst({
      where: { id: driverId, role: 'Driver' },
      select: { id: true },
    });
    if (!driver) return { error: 'Driver tidak ditemukan' };
  }

  return {
    values: {
      merek: payload.merek.trim(),
      platNomor: payload.plat_nomor.trim(),
      driverId,
    },
  };
}

export async function handleVehicleRequest(request, response, url, _database, match) {
  const [, id] = match;

  if (request.method === 'GET' && !id) {
    const query = (url.searchParams.get('search') || '').trim();
    const driverIdParam = url.searchParams.get('driver_id');
    const driverId = driverIdParam === null ? null : Number(driverIdParam);
    if (driverId !== null && (!Number.isInteger(driverId) || driverId < 1)) {
      respond(response, 400, { message: 'driver_id tidak valid' });
      return;
    }

    const vehicles = await prisma.vehicle.findMany({
      where: {
        ...(driverId === null ? {} : { driverId }),
        ...(query ? {
          OR: [
            { merek: { contains: query, mode: 'insensitive' } },
            { platNomor: { contains: query, mode: 'insensitive' } },
          ],
        } : {}),
      },
      include: vehicleInclude,
      orderBy: { id: 'asc' },
    });
    respond(response, 200, vehicles.map(serializeVehicle));
    return;
  }

  if (request.method === 'POST' && !id) {
    const payload = await readObjectBody(request);
    const result = await validateVehicle(payload);
    if (result.error) {
      respond(response, 400, { message: result.error });
      return;
    }

    const vehicle = await prisma.vehicle.create({
      data: result.values,
      include: vehicleInclude,
    });
    respond(response, 201, serializeVehicle(vehicle));
    return;
  }

  if (!id) {
    respond(response, 405, { message: 'Method tidak diizinkan' });
    return;
  }

  const vehicleId = Number(id);
  const currentVehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!currentVehicle) {
    respond(response, 404, { message: 'Kendaraan tidak ditemukan' });
    return;
  }

  if (request.method === 'PUT') {
    const payload = await readObjectBody(request);
    const result = await validateVehicle(payload);
    if (result.error) {
      respond(response, 400, { message: result.error });
      return;
    }

    const vehicle = await prisma.vehicle.update({
      where: { id: currentVehicle.id },
      data: result.values,
      include: vehicleInclude,
    });
    respond(response, 200, serializeVehicle(vehicle));
    return;
  }

  if (request.method === 'DELETE') {
    await prisma.vehicle.delete({ where: { id: currentVehicle.id } });
    respond(response, 200, { message: 'Kendaraan berhasil dihapus' });
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
