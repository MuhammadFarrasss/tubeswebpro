import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { prisma } from '../api/prisma.js';

const databasePath = fileURLToPath(new URL('../db.json', import.meta.url));

function createdAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Tanggal seed tidak valid: ${value}`);
  }
  return date;
}

const database = JSON.parse(await readFile(databasePath, 'utf8'));

try {
  for (const user of database.users) {
    const data = {
      username: user.username,
      role: user.role,
      passwordHash: await bcrypt.hash(user.key, 12),
      gambar: user.gambar || null,
      createdAt: createdAt(user.created_at),
    };
    await prisma.user.upsert({
      where: { id: user.id },
      create: { id: user.id, ...data },
      update: data,
    });
  }

  for (const vehicle of database.kendaraans) {
    const data = {
      merek: vehicle.merek,
      platNomor: vehicle.plat_nomor,
      status: vehicle.status,
      driverId: vehicle.driver_id,
      gambar: vehicle.gambar || null,
      createdAt: createdAt(vehicle.created_at),
    };
    await prisma.vehicle.upsert({
      where: { id: vehicle.id },
      create: { id: vehicle.id, ...data },
      update: data,
    });
  }

  for (const receipt of database.bensin) {
    const data = {
      driverId: receipt.driver_id,
      vehicleId: receipt.kendaraan_id,
      nominal: receipt.nominal,
      gambar: receipt.gambar || null,
      status: receipt.status,
      createdAt: createdAt(receipt.created_at),
    };
    await prisma.fuelReceipt.upsert({
      where: { id: receipt.id },
      create: { id: receipt.id, ...data },
      update: data,
    });
  }

  for (const request of database.towing) {
    const data = {
      driverId: request.driver_id,
      vehicleId: request.kendaraan_id,
      lokasi: request.lokasi,
      status: request.status,
      catatan: request.catatan || null,
      createdAt: createdAt(request.created_at),
    };
    await prisma.towingRequest.upsert({
      where: { id: request.id },
      create: { id: request.id, ...data },
      update: data,
    });
  }

  for (const report of database.kerusakans) {
    const data = {
      driverId: report.driver_id,
      vehicleId: report.kendaraan_id,
      mechanicId: report.mekanik_id,
      status: report.status,
      isAccept: report.is_accept,
      catatan: report.catatan,
      kendala: report.kendala,
      gambar: report.gambar || null,
      createdAt: createdAt(report.created_at),
    };
    await prisma.repairReport.upsert({
      where: { id: report.id },
      create: { id: report.id, ...data },
      update: data,
    });
  }

  for (const bill of database.bills) {
    const data = {
      repairId: bill.kerusakan_id,
      mechanicId: bill.mekanik_id,
      nominal: bill.nominal,
      deskripsi: bill.deskripsi,
      gambar: bill.gambar || null,
      createdAt: createdAt(bill.created_at),
    };
    await prisma.bill.upsert({
      where: { id: bill.id },
      create: { id: bill.id, ...data },
      update: data,
    });
  }

  for (const table of ['users', 'kendaraans', 'bensin', 'towing', 'kerusakans', 'bills']) {
    await prisma.$queryRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM "${table}"`,
    );
  }

  console.log('Data awal dari db.json berhasil disalin ke PostgreSQL.');
} finally {
  await prisma.$disconnect();
}
