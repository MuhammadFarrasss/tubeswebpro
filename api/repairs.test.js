import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  user: { findFirst: vi.fn() },
  vehicle: { findFirst: vi.fn(), update: vi.fn() },
  repairReport: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  $transaction: vi.fn(),
}));

vi.mock('./prisma.js', () => ({ prisma: prismaMock }));

import { handleRepairRequest, repairRoute } from './repairs.js';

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

function makeReport(overrides = {}) {
  const createdAt = new Date('2026-12-10T10:00:00.000Z');
  return {
    id: 20,
    driverId: 2,
    vehicleId: 3,
    mechanicId: null,
    status: 'Pending',
    isAccept: false,
    catatan: 'Mesin berbunyi',
    kendala: [{ name: 'Mesin', description: 'Berbunyi' }],
    gambar: null,
    createdAt,
    driver: {
      id: 2,
      username: 'driver_a',
      role: 'Driver',
      gambar: null,
      createdAt,
      passwordHash: 'must-not-be-returned',
    },
    mechanic: null,
    vehicle: {
      id: 3,
      merek: 'Avanza',
      platNomor: 'B1234CD',
      status: 'Normal',
      driverId: 2,
      gambar: null,
      createdAt,
    },
    ...overrides,
  };
}

async function callHandler(method, path, body) {
  const request = { method, body };
  const response = makeResponse();
  const url = new URL(path, 'http://localhost');
  await handleRepairRequest(request, response, url, null, url.pathname.match(repairRoute));
  return response;
}

beforeEach(() => {
  vi.clearAllMocks();
  prismaMock.user.findFirst.mockResolvedValue(null);
  prismaMock.vehicle.findFirst.mockResolvedValue(null);
  prismaMock.vehicle.update.mockResolvedValue({});
  prismaMock.repairReport.findMany.mockResolvedValue([]);
  prismaMock.repairReport.findUnique.mockResolvedValue(null);
  prismaMock.repairReport.create.mockResolvedValue(makeReport());
  prismaMock.repairReport.update.mockResolvedValue(makeReport());
  prismaMock.$transaction.mockImplementation((callback) => callback(prismaMock));
});

describe('Prisma repair reports', () => {
  it('filters reports and returns frontend-compatible fields without credential hashes', async () => {
    prismaMock.repairReport.findMany.mockResolvedValue([
      makeReport({
        mechanicId: 4,
        status: 'Perbaikan',
        mechanic: {
          id: 4,
          username: 'mekanik_a',
          role: 'Mekanik',
          gambar: null,
          createdAt: new Date('2026-12-10T10:00:00.000Z'),
          passwordHash: 'must-not-be-returned',
        },
      }),
    ]);

    const response = await callHandler(
      'GET',
      '/api/kerusakan?driver_id=2&mekanik_id=4&status=Perbaikan',
    );

    expect(response.statusCode).toBe(200);
    expect(prismaMock.repairReport.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { driverId: 2, mechanicId: 4, status: 'Perbaikan' },
    }));
    expect(response.body[0]).toMatchObject({
      driver_id: 2,
      kendaraan_id: 3,
      mekanik_id: 4,
      is_accept: false,
      kendaraan: { plat_nomor: 'B1234CD' },
      mekanik: { username: 'mekanik_a' },
    });
    expect(response.body[0].driver.passwordHash).toBeUndefined();
  });

  it('creates a validated report for a driver-assigned vehicle', async () => {
    prismaMock.user.findFirst.mockResolvedValue({ id: 2, role: 'Driver' });
    prismaMock.vehicle.findFirst.mockResolvedValue({ id: 3, driverId: 2 });
    prismaMock.repairReport.create.mockResolvedValue(makeReport());

    const response = await callHandler('POST', '/api/kerusakan', {
      driver_id: 2,
      kendaraan_id: 3,
      catatan: '  Mesin berbunyi  ',
      kendala: [{ name: '  Mesin ', description: ' Bunyi kasar ' }],
    });

    expect(response.statusCode).toBe(201);
    expect(prismaMock.repairReport.create).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        driverId: 2,
        vehicleId: 3,
        status: 'Pending',
        isAccept: false,
        catatan: 'Mesin berbunyi',
        kendala: [{ name: 'Mesin', description: 'Bunyi kasar' }],
      },
    }));
  });

  it('updates the report and vehicle together when assigning a mechanic', async () => {
    const pendingReport = makeReport();
    const mechanic = {
      id: 4,
      username: 'mekanik_a',
      role: 'Mekanik',
      gambar: null,
      createdAt: new Date('2026-12-10T10:00:00.000Z'),
    };
    prismaMock.repairReport.findUnique.mockResolvedValue(pendingReport);
    prismaMock.user.findFirst.mockResolvedValue(mechanic);
    prismaMock.repairReport.update.mockResolvedValue(makeReport({
      mechanicId: 4,
      status: 'Perbaikan',
      isAccept: true,
      mechanic,
    }));

    const response = await callHandler('PATCH', '/api/kerusakan/20/approve', { mekanik_id: 4 });

    expect(response.statusCode).toBe(200);
    expect(response.body).toMatchObject({ status: 'Perbaikan', is_accept: true, mekanik_id: 4 });
    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
    expect(prismaMock.vehicle.update).toHaveBeenCalledWith({
      where: { id: 3 },
      data: { status: 'Perbaikan' },
    });
  });

  it('only lets the owning driver cancel a pending report', async () => {
    prismaMock.repairReport.findUnique.mockResolvedValue(makeReport());

    const response = await callHandler(
      'PATCH',
      '/api/kerusakan/20/cancel?driver_id=9',
    );

    expect(response.statusCode).toBe(403);
    expect(prismaMock.repairReport.update).not.toHaveBeenCalled();
  });

  it('returns a vehicle to Normal when its assigned repair is completed', async () => {
    prismaMock.repairReport.findUnique.mockResolvedValue(makeReport({
      mechanicId: 4,
      status: 'Perbaikan',
    }));
    prismaMock.repairReport.update.mockResolvedValue(makeReport({
      mechanicId: 4,
      status: 'Normal',
      isAccept: true,
    }));

    const response = await callHandler(
      'PATCH',
      '/api/kerusakan/20/complete?mekanik_id=4',
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('Normal');
    expect(prismaMock.vehicle.update).toHaveBeenCalledWith({
      where: { id: 3 },
      data: { status: 'Normal' },
    });
  });

  it('rejects invalid filters before querying Prisma', async () => {
    const response = await callHandler('GET', '/api/kerusakan?driver_id=invalid');

    expect(response.statusCode).toBe(400);
    expect(prismaMock.repairReport.findMany).not.toHaveBeenCalled();
  });
});
