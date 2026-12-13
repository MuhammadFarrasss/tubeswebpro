import { prisma } from './prisma.js';
import { readObjectBody, respond } from './http.js';
import { serializeVehicle } from './serializers.js';

export const vehicleRoute = /^\/api\/kendaraans(?:\/(\d+))?$/;

async function validateVehicle(payload) {
  if (typeof payload.merek !== 'string' || !payload.merek.trim()
    || typeof payload.plat_nomor !== 'string' || !payload.plat_nomor.trim()) {
    return { error: 'Merek dan plat nomor wajib diisi' };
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

  return { values: {
    merek: payload.merek.trim(),
    platNomor: payload.plat_nomor.trim(),
    driverId,
  } };
}

const vehicleInclude = {
  driver: { select: { id: true, username: true, role: true, gambar: true, createdAt: true } },
};

export async function handleVehicleRequest(request, response, url, match) {
  const [, id] = match;

  if (request.method === 'GET' && !id) {
    const query = (url.searchParams.get('search') || '').trim();
    const driverIdParam = url.searchParams.get('driver_id');
    const driverId = driverIdParam === null ? null : Number(driverIdParam);
    if (driverId !== null && !Number.isInteger(driverId)) {
      respond(response, 400, { message: 'driver_id tidak valid' });
      return;
    }

    const where = {
      ...(driverId === null ? {} : { driverId }),
      ...(query ? {
        OR: [
          { merek: { contains: query, mode: 'insensitive' } },
          { platNomor: { contains: query, mode: 'insensitive' } },
        ],
      } : {}),
    };
    const vehicles = await prisma.vehicle.findMany({
      where,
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

  if (request.method === 'PUT' && id) {
    const payload = await readObjectBody(request);
    const result = await validateVehicle(payload);
    if (result.error) {
      respond(response, 400, { message: result.error });
      return;
    }

    const vehicle = await prisma.vehicle.findUnique({ where: { id: Number(id) } });
    if (!vehicle) {
      respond(response, 404, { message: 'Kendaraan tidak ditemukan' });
      return;
    }

    const updatedVehicle = await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: result.values,
      include: vehicleInclude,
    });
    respond(response, 200, serializeVehicle(updatedVehicle));
    return;
  }

  if (request.method === 'DELETE' && id) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: Number(id) } });
    if (!vehicle) {
      respond(response, 404, { message: 'Kendaraan tidak ditemukan' });
      return;
    }

    await prisma.vehicle.delete({ where: { id: vehicle.id } });
    respond(response, 200, { message: 'Kendaraan berhasil dihapus' });
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
