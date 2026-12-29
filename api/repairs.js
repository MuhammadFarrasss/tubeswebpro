import { readObjectBody, respond } from './http.js';
import { prisma } from './prisma.js';

export const repairRoute = /^\/api\/kerusakan(?:\/(\d+)(?:\/(approve|complete|cancel))?)?$/;

const userSelect = {
  id: true,
  username: true,
  role: true,
  gambar: true,
  createdAt: true,
};
const vehicleSelect = {
  id: true,
  merek: true,
  platNomor: true,
  status: true,
  driverId: true,
  gambar: true,
  createdAt: true,
};

export const repairRelations = {
  driver: { select: userSelect },
  mechanic: { select: userSelect },
  vehicle: { select: vehicleSelect },
};

function serializeDate(value) {
  return value instanceof Date ? value.toISOString() : value;
}

export function serializeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    gambar: user.gambar,
    created_at: serializeDate(user.createdAt),
  };
}

export function serializeVehicle(vehicle) {
  if (!vehicle) return null;
  return {
    id: vehicle.id,
    merek: vehicle.merek,
    plat_nomor: vehicle.platNomor,
    status: vehicle.status,
    driver_id: vehicle.driverId,
    gambar: vehicle.gambar,
    created_at: serializeDate(vehicle.createdAt),
  };
}

export function serializeRepair(report) {
  if (!report) return null;
  return {
    id: report.id,
    driver_id: report.driverId,
    kendaraan_id: report.vehicleId,
    mekanik_id: report.mechanicId,
    status: report.status,
    is_accept: report.isAccept,
    catatan: report.catatan,
    kendala: report.kendala,
    gambar: report.gambar,
    created_at: serializeDate(report.createdAt),
    driver: serializeUser(report.driver),
    mekanik: serializeUser(report.mechanic),
    kendaraan: serializeVehicle(report.vehicle),
  };
}

function positiveInteger(value) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function handleRepairRequest(request, response, url, _database, match) {
  const [, id, action] = match;

  if (request.method === 'GET' && !id) {
    const driverIdParam = url.searchParams.get('driver_id');
    const mechanicIdParam = url.searchParams.get('mekanik_id');
    const driverId = driverIdParam === null ? null : positiveInteger(driverIdParam);
    const mechanicId = mechanicIdParam === null ? null : positiveInteger(mechanicIdParam);
    const status = url.searchParams.get('status');

    if ((driverIdParam !== null && driverId === null)
      || (mechanicIdParam !== null && mechanicId === null)) {
      respond(response, 400, { message: 'ID driver atau mekanik tidak valid' });
      return;
    }

    const where = {};
    if (driverId !== null) where.driverId = driverId;
    if (mechanicId !== null) where.mechanicId = mechanicId;
    if (status) where.status = status;

    const reports = await prisma.repairReport.findMany({
      where,
      include: repairRelations,
      orderBy: { createdAt: 'desc' },
    });
    respond(response, 200, reports.map(serializeRepair));
    return;
  }

  if (request.method === 'POST' && !id) {
    const payload = await readObjectBody(request);
    const driverId = positiveInteger(payload.driver_id);
    const vehicleId = positiveInteger(payload.kendaraan_id);
    const catatan = typeof payload.catatan === 'string' ? payload.catatan.trim() : '';
    const kendala = payload.kendala;

    if (driverId === null
      || !await prisma.user.findFirst({ where: { id: driverId, role: 'Driver' } })) {
      respond(response, 400, { message: 'Driver tidak ditemukan' });
      return;
    }
    if (vehicleId === null
      || !await prisma.vehicle.findFirst({ where: { id: vehicleId, driverId } })) {
      respond(response, 400, { message: 'Kendaraan tidak ditemukan atau bukan milik driver ini' });
      return;
    }
    if (!catatan || catatan.length > 1000) {
      respond(response, 400, { message: 'Catatan wajib diisi dan maksimal 1000 karakter' });
      return;
    }
    if (!Array.isArray(kendala) || kendala.length === 0
      || kendala.some((item) => !item || typeof item.name !== 'string' || !item.name.trim())) {
      respond(response, 400, { message: 'Tambahkan minimal satu kendala dengan nama yang valid' });
      return;
    }

    const report = await prisma.repairReport.create({
      data: {
        driverId,
        vehicleId,
        status: 'Pending',
        isAccept: false,
        catatan,
        kendala: kendala.map((item) => ({
          name: item.name.trim(),
          description: typeof item.description === 'string' ? item.description.trim() : '',
        })),
      },
      include: repairRelations,
    });
    respond(response, 201, serializeRepair(report));
    return;
  }

  const reportId = positiveInteger(id);
  const report = reportId === null
    ? null
    : await prisma.repairReport.findUnique({ where: { id: reportId }, include: repairRelations });
  if (!report) {
    respond(response, 404, { message: 'Laporan kerusakan tidak ditemukan' });
    return;
  }

  if (request.method === 'PATCH' && action === 'cancel') {
    const driverId = positiveInteger(url.searchParams.get('driver_id'));
    if (driverId === null || report.driverId !== driverId) {
      respond(response, 403, { message: 'Tidak dapat membatalkan laporan milik driver lain' });
      return;
    }
    if (report.status !== 'Pending') {
      respond(response, 409, { message: 'Hanya laporan berstatus Pending yang dapat dibatalkan' });
      return;
    }

    const updatedReport = await prisma.repairReport.update({
      where: { id: report.id },
      data: { status: 'Cancelled' },
      include: repairRelations,
    });
    respond(response, 200, serializeRepair(updatedReport));
    return;
  }

  if (request.method === 'PATCH' && action === 'approve') {
    const payload = await readObjectBody(request);
    const mechanicId = positiveInteger(payload.mekanik_id);
    if (report.status !== 'Pending') {
      respond(response, 409, { message: 'Hanya laporan Pending yang dapat ditugaskan' });
      return;
    }
    if (mechanicId === null
      || !await prisma.user.findFirst({ where: { id: mechanicId, role: 'Mekanik' } })) {
      respond(response, 400, { message: 'Mekanik tidak ditemukan' });
      return;
    }

    const updatedReport = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.repairReport.update({
        where: { id: report.id },
        data: { mechanicId, status: 'Perbaikan', isAccept: true },
        include: repairRelations,
      });
      await transaction.vehicle.update({
        where: { id: report.vehicleId },
        data: { status: 'Perbaikan' },
      });
      return updated;
    });
    respond(response, 200, serializeRepair(updatedReport));
    return;
  }

  if (request.method === 'PATCH' && action === 'complete') {
    const mechanicId = positiveInteger(url.searchParams.get('mekanik_id'));
    if (mechanicId === null || report.mechanicId !== mechanicId) {
      respond(response, 403, { message: 'Laporan ini bukan tugas mekanik tersebut' });
      return;
    }
    if (report.status !== 'Perbaikan') {
      respond(response, 409, { message: 'Hanya laporan berstatus Perbaikan yang dapat diselesaikan' });
      return;
    }

    const updatedReport = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.repairReport.update({
        where: { id: report.id },
        data: { status: 'Normal' },
        include: repairRelations,
      });
      await transaction.vehicle.update({
        where: { id: report.vehicleId },
        data: { status: 'Normal' },
      });
      return updated;
    });
    respond(response, 200, serializeRepair(updatedReport));
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
