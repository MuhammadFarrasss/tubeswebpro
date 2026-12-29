import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  bill: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
  repairReport: { findUnique: vi.fn() },
}));

vi.mock('./prisma.js', () => ({ prisma: prismaMock }));

import { handleBillRequest, billRoute } from './bills.js';

function makeResponse() {
  return {
    statusCode: 0,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function makeBill() {
  const createdAt = new Date('2026-12-10T10:00:00.000Z');
  const user = {
    id: 4,
    username: 'mekanik_a',
    role: 'Mekanik',
    gambar: null,
    createdAt,
    passwordHash: 'must-not-be-returned',
  };
  return {
    id: 8,
    repairId: 20,
    mechanicId: 4,
    nominal: 250000,
    deskripsi: 'Penggantian komponen',
    gambar: null,
    createdAt,
    mechanic: user,
    repair: {
      id: 20,
      driverId: 2,
      vehicleId: 3,
      mechanicId: 4,
      status: 'Perbaikan',
      isAccept: true,
      catatan: 'Mesin berbunyi',
      kendala: [{ name: 'Mesin', description: '' }],
      gambar: null,
      createdAt,
      driver: { ...user, id: 2, username: 'driver_a', role: 'Driver' },
      mechanic: user,
      vehicle: {
        id: 3,
        merek: 'Avanza',
        platNomor: 'B1234CD',
        status: 'Perbaikan',
        driverId: 2,
        gambar: null,
        createdAt,
      },
    },
  };
}

async function callHandler(method, path, body, auth) {
  const request = { method, body, auth };
  const response = makeResponse();
  const url = new URL(path, 'http://localhost');
  await handleBillRequest(request, response, url, null, url.pathname.match(billRoute));
  return response;
}

beforeEach(() => {
  vi.clearAllMocks();
  prismaMock.bill.findMany.mockResolvedValue([]);
  prismaMock.bill.findUnique.mockResolvedValue(null);
  prismaMock.bill.create.mockResolvedValue(makeBill());
  prismaMock.repairReport.findUnique.mockResolvedValue({
    mechanicId: 4,
    status: 'Perbaikan',
  });
});

describe('Prisma repair bills', () => {
  it('returns nested bill, repair, and vehicle fields without credential hashes', async () => {
    prismaMock.bill.findMany.mockResolvedValue([makeBill()]);

    const response = await callHandler('GET', '/api/bills');

    expect(response.statusCode).toBe(200);
    expect(response.body[0]).toMatchObject({
      kerusakan_id: 20,
      mekanik_id: 4,
      kerusakan: { driver_id: 2, kendaraan: { plat_nomor: 'B1234CD' } },
      kendaraan: { merek: 'Avanza' },
      mekanik: { username: 'mekanik_a' },
    });
    expect(response.body[0].mekanik.passwordHash).toBeUndefined();
  });

  it('creates a bill only for an active repair assigned to that mechanic', async () => {
    const response = await callHandler('POST', '/api/bills', {
      kerusakan_id: 20,
      mekanik_id: 4,
      nominal: 250000,
      deskripsi: '  Penggantian komponen  ',
    });

    expect(response.statusCode).toBe(201);
    expect(prismaMock.bill.create).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        repairId: 20,
        mechanicId: 4,
        nominal: 250000,
        deskripsi: 'Penggantian komponen',
      },
    }));
    expect(response.body.kerusakan_id).toBe(20);
  });

  it('rejects fractional bill amounts', async () => {
    const response = await callHandler('POST', '/api/bills', {
      kerusakan_id: 20,
      mekanik_id: 4,
      nominal: 1000.5,
      deskripsi: 'Komponen',
    });

    expect(response.statusCode).toBe(400);
    expect(prismaMock.bill.create).not.toHaveBeenCalled();
  });

  it('does not allow a different mechanic to submit a bill', async () => {
    const response = await callHandler('POST', '/api/bills', {
      kerusakan_id: 20,
      mekanik_id: 5,
      nominal: 250000,
      deskripsi: 'Penggantian komponen',
    });

    expect(response.statusCode).toBe(403);
    expect(prismaMock.bill.create).not.toHaveBeenCalled();
  });

  it('scopes GET /api/bills to the authenticated mechanic', async () => {
    prismaMock.bill.findMany.mockResolvedValue([makeBill()]);

    const response = await callHandler('GET', '/api/bills?mekanik_id=99', undefined, { userId: 4, role: 'Mekanik' });

    expect(response.statusCode).toBe(200);
    expect(prismaMock.bill.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { mechanicId: 4 },
    }));
  });
});
