import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  fuelReceipt: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  user: { findFirst: vi.fn() },
  vehicle: { findFirst: vi.fn() },
}));

vi.mock('./prisma.js', () => ({ prisma: prismaMock }));

import { handleFuelRequest, fuelRoute } from './fuel.js';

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

function makeReceipt(overrides = {}) {
  const createdAt = new Date('2026-12-10T10:00:00.000Z');
  return {
    id: 8,
    driverId: 2,
    vehicleId: 3,
    nominal: 25000,
    gambar: null,
    status: 'Pending',
    createdAt,
    driver: {
      id: 2,
      username: 'driver_a',
      role: 'Driver',
      gambar: null,
      createdAt,
      passwordHash: 'must-not-be-returned',
    },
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
  await handleFuelRequest(request, response, url, null, url.pathname.match(fuelRoute));
  return response;
}

beforeEach(() => {
  vi.clearAllMocks();
  prismaMock.fuelReceipt.findMany.mockResolvedValue([]);
  prismaMock.fuelReceipt.findUnique.mockResolvedValue(null);
  prismaMock.fuelReceipt.create.mockResolvedValue(makeReceipt());
  prismaMock.fuelReceipt.updateMany.mockResolvedValue({ count: 1 });
  prismaMock.user.findFirst.mockResolvedValue({ id: 2 });
  prismaMock.vehicle.findFirst.mockResolvedValue({ id: 3 });
});

describe('Prisma fuel receipts', () => {
  it('lists only the requested driver receipts with safe legacy response fields', async () => {
    prismaMock.fuelReceipt.findMany.mockResolvedValue([makeReceipt()]);

    const response = await callHandler('GET', '/api/bensin?driver_id=2');

    expect(response.statusCode).toBe(200);
    expect(prismaMock.fuelReceipt.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { driverId: 2 },
    }));
    expect(response.body[0]).toMatchObject({
      driver_id: 2,
      kendaraan_id: 3,
      kendaraan: { plat_nomor: 'B1234CD' },
      driver: { username: 'driver_a', role: 'Driver' },
    });
    expect(response.body[0].driver.passwordHash).toBeUndefined();
  });

  it('creates a validated receipt through Prisma', async () => {
    const response = await callHandler('POST', '/api/bensin', {
      driver_id: 2,
      kendaraan_id: 3,
      nominal: 25000,
      gambar: null,
    });

    expect(response.statusCode).toBe(201);
    expect(prismaMock.fuelReceipt.create).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        driverId: 2,
        vehicleId: 3,
        nominal: 25000,
        gambar: null,
        status: 'Pending',
      },
    }));
    expect(response.body.created_at).toBe('2026-12-10T10:00:00.000Z');
  });

  it('rejects fractional amounts and invalid image data before creating a receipt', async () => {
    const fractional = await callHandler('POST', '/api/bensin', {
      driver_id: 2,
      kendaraan_id: 3,
      nominal: 25000.5,
    });
    const invalidImage = await callHandler('POST', '/api/bensin', {
      driver_id: 2,
      kendaraan_id: 3,
      nominal: 25000,
      gambar: 'https://example.com/receipt.jpg',
    });

    expect(fractional.statusCode).toBe(400);
    expect(invalidImage.statusCode).toBe(400);
    expect(prismaMock.fuelReceipt.create).not.toHaveBeenCalled();
  });

  it('cancels only a pending receipt owned by the requested driver', async () => {
    prismaMock.fuelReceipt.findUnique
      .mockResolvedValueOnce(makeReceipt())
      .mockResolvedValueOnce(makeReceipt({ status: 'Cancelled' }));

    const response = await callHandler('PATCH', '/api/bensin/8/cancel?driver_id=2');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('Cancelled');
    expect(prismaMock.fuelReceipt.updateMany).toHaveBeenCalledWith({
      where: { id: 8, driverId: 2, status: 'Pending' },
      data: { status: 'Cancelled' },
    });
  });

  it('rejects cancellation by another driver without updating the receipt', async () => {
    prismaMock.fuelReceipt.findUnique.mockResolvedValue(makeReceipt());

    const response = await callHandler('PATCH', '/api/bensin/8/cancel?driver_id=5');

    expect(response.statusCode).toBe(403);
    expect(prismaMock.fuelReceipt.updateMany).not.toHaveBeenCalled();
  });
});
