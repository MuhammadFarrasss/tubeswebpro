import { readObjectBody, respond } from './http.js';
import { prisma } from './prisma.js';
import {
  repairRelations,
  serializeRepair,
  serializeUser,
  serializeVehicle,
} from './repairs.js';

export const billRoute = /^\/api\/bills(?:\/(\d+))?$/;

const billRelations = {
  mechanic: {
    select: {
      id: true,
      username: true,
      role: true,
      gambar: true,
      createdAt: true,
    },
  },
  repair: { include: repairRelations },
};

function serializeDate(value) {
  return value instanceof Date ? value.toISOString() : value;
}

function serializeBill(bill) {
  const repair = serializeRepair(bill.repair);
  return {
    id: bill.id,
    kerusakan_id: bill.repairId,
    mekanik_id: bill.mechanicId,
    nominal: bill.nominal,
    deskripsi: bill.deskripsi,
    gambar: bill.gambar,
    created_at: serializeDate(bill.createdAt),
    mekanik: serializeUser(bill.mechanic),
    kerusakan: repair,
    kendaraan: repair?.kendaraan || serializeVehicle(bill.repair?.vehicle),
  };
}

function positiveInteger(value) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function handleBillRequest(request, response, url, _database, match) {
  const [, id] = match;

  if (request.method === 'GET' && !id) {
    const mechanicIdParam = url?.searchParams?.get('mekanik_id') ?? null;
    const isMekanik = request.auth?.role === 'Mekanik';
    const mechanicId = isMekanik
      ? request.auth.userId
      : (mechanicIdParam === null ? null : positiveInteger(mechanicIdParam));

    if (!isMekanik && mechanicIdParam !== null && mechanicId === null) {
      respond(response, 400, { message: 'mekanik_id tidak valid' });
      return;
    }

    const where = mechanicId === null ? undefined : { mechanicId };
    const bills = await prisma.bill.findMany({
      ...(where ? { where } : {}),
      include: billRelations,
      orderBy: { createdAt: 'desc' },
    });
    respond(response, 200, bills.map(serializeBill));
    return;
  }

  if (request.method === 'POST' && !id) {
    const payload = await readObjectBody(request);
    const repairId = positiveInteger(payload.kerusakan_id);
    const mechanicId = positiveInteger(payload.mekanik_id);
    const nominal = Number(payload.nominal);
    const deskripsi = typeof payload.deskripsi === 'string' ? payload.deskripsi.trim() : '';

    if (repairId === null || mechanicId === null) {
      respond(response, 403, { message: 'Laporan ini bukan tugas mekanik tersebut' });
      return;
    }

    const report = await prisma.repairReport.findUnique({
      where: { id: repairId },
      select: { mechanicId: true, status: true },
    });
    if (!report || report.mechanicId !== mechanicId) {
      respond(response, 403, { message: 'Laporan ini bukan tugas mekanik tersebut' });
      return;
    }
    if (report.status !== 'Perbaikan') {
      respond(response, 409, { message: 'Bill hanya dapat dibuat untuk perbaikan yang sedang berjalan' });
      return;
    }
    if (!Number.isSafeInteger(nominal) || nominal < 1000 || nominal > 50000000) {
      respond(response, 400, { message: 'Nominal harus antara Rp 1.000 dan Rp 50.000.000' });
      return;
    }
    if (!deskripsi || deskripsi.length > 1000) {
      respond(response, 400, { message: 'Deskripsi wajib diisi dan maksimal 1000 karakter' });
      return;
    }

    const bill = await prisma.bill.create({
      data: { repairId, mechanicId, nominal, deskripsi },
      include: billRelations,
    });
    respond(response, 201, serializeBill(bill));
    return;
  }

  if (!id) {
    respond(response, 405, { message: 'Method tidak diizinkan' });
    return;
  }

  const billId = positiveInteger(id);
  if (billId === null) {
    respond(response, 404, { message: 'Bill perbaikan tidak ditemukan' });
    return;
  }

  const bill = await prisma.bill.findUnique({ where: { id: billId } });
  if (!bill) {
    respond(response, 404, { message: 'Bill perbaikan tidak ditemukan' });
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
