import { prisma } from './prisma.js';
import { respond } from './http.js';

export const dashboardRoute = /^\/api\/dashboard$/;

const MONTH_LABELS = new Intl.DateTimeFormat('id-ID', { month: 'short' });
const ACTIVITY_DATE = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
const BILL_AMOUNT = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

async function buildStats() {
  const [
    totalKendaraan,
    totalDriver,
    totalMekanik,
    kendaraanNormal,
    kendaraanPerbaikan,
    totalPengajuan,
    perbaikanSelesai,
    pendingKerusakan,
    billTotal,
  ] = await Promise.all([
    prisma.vehicle.count(),
    prisma.user.count({ where: { role: 'Driver' } }),
    prisma.user.count({ where: { role: 'Mekanik' } }),
    prisma.vehicle.count({ where: { status: 'Normal' } }),
    prisma.vehicle.count({ where: { status: 'Perbaikan' } }),
    prisma.repairReport.count(),
    prisma.repairReport.count({ where: { status: 'Normal' } }),
    prisma.repairReport.count({ where: { status: 'Pending' } }),
    prisma.bill.aggregate({ _sum: { nominal: true } }),
  ]);

  return {
    total_kendaraan: totalKendaraan,
    total_driver: totalDriver,
    total_mekanik: totalMekanik,
    kendaraan_normal: kendaraanNormal,
    kendaraan_perbaikan: kendaraanPerbaikan,
    total_pengajuan: totalPengajuan,
    perbaikan_selesai: perbaikanSelesai,
    pending_kerusakan: pendingKerusakan,
    total_bill: billTotal._sum.nominal || 0,
  };
}

async function buildChartData(now) {
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1);
    return {
      key: monthKey(date),
      bulan: MONTH_LABELS.format(date),
      pengajuan: 0,
      selesai: 0,
    };
  });
  const monthByKey = new Map(months.map((month) => [month.key, month]));
  const reports = await prisma.repairReport.findMany({
    where: { createdAt: { gte: firstMonth, lt: nextMonth } },
    select: { createdAt: true, status: true },
  });

  reports.forEach((report) => {
    const date = new Date(report.createdAt);
    const month = monthByKey.get(monthKey(date));
    if (!month) return;
    month.pengajuan += 1;
    if (report.status === 'Normal') month.selesai += 1;
  });

  return months.map(({ bulan, pengajuan, selesai }) => ({ bulan, pengajuan, selesai }));
}

async function buildActivities() {
  const [reports, bills, receipts, towingRequests] = await Promise.all([
    prisma.repairReport.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        driver: { select: { username: true } },
        vehicle: { select: { merek: true } },
      },
    }),
    prisma.bill.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { mechanic: { select: { username: true } } },
    }),
    prisma.fuelReceipt.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { driver: { select: { username: true } } },
    }),
    prisma.towingRequest.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { driver: { select: { username: true } } },
    }),
  ]);
  const activities = [
    ...reports.map((report) => ({
      id: `kerusakan-${report.id}`,
      type: 'kerusakan',
      message: `${report.driver?.username || 'Driver'} mengajukan perbaikan ${report.vehicle?.merek || 'kendaraan'}`,
      createdAt: report.createdAt,
    })),
    ...bills.map((bill) => ({
      id: `bill-${bill.id}`,
      type: 'bill',
      message: `${bill.mechanic?.username || 'Mekanik'} submit bill ${BILL_AMOUNT.format(bill.nominal)}`,
      createdAt: bill.createdAt,
    })),
    ...receipts.map((receipt) => ({
      id: `bensin-${receipt.id}`,
      type: 'bensin',
      message: `${receipt.driver?.username || 'Driver'} upload struk bensin`,
      createdAt: receipt.createdAt,
    })),
    ...towingRequests.map((request) => ({
      id: `towing-${request.id}`,
      type: 'towing',
      message: `${request.driver?.username || 'Driver'} mengajukan towing`,
      createdAt: request.createdAt,
    })),
  ];

  return activities
    .filter((activity) => !Number.isNaN(new Date(activity.createdAt).getTime()))
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 5)
    .map((activity) => ({
      id: activity.id,
      type: activity.type,
      message: activity.message,
      time: ACTIVITY_DATE.format(new Date(activity.createdAt)),
    }));
}

export async function handleDashboardRequest(request, response) {
  if (request.method !== 'GET') {
    respond(response, 405, { message: 'Method tidak diizinkan' });
    return;
  }

  const [stats, chartData, activities] = await Promise.all([
    buildStats(),
    buildChartData(new Date()),
    buildActivities(),
  ]);

  respond(response, 200, { stats, chartData, activities });
}
