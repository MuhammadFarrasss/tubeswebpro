import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  towingRequest: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  user: { findFirst: vi.fn() },
  vehicle: { findFirst: vi.fn() },
}));

vi.mock('./prisma.js', () => ({ prisma: prismaMock }));

import { handleTowingRequest, towingRoute } from './towing.js';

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

function makeTowing(overrides = {}) {
  const createdAt = new Date('2026-12-10T10:00:00.000Z');
  return {
    id: 8,
    driverId: 2,
    vehicleId: 3,
    lokasi: 'Jl. Merdeka nomor 10',
    catatan: '',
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
  await handleTowingRequest(request, response, url, null, url.pathname.match(towingRoute));
  return response;
}

beforeEach(() => {
  vi.clearAllMocks();
  prismaMock.towingRequest.findMany.mockResolvedValue([]);
  prismaMock.towingRequest.findUnique.mockResolvedValue(null);
  prismaMock.towingRequest.create.mockResolvedValue(makeTowing());
  prismaMock.towingRequest.updateMany.mockResolvedValue({ count: 1 });
  prismaMock.user.findFirst.mockResolvedValue({ id: 2 });
  prismaMock.vehicle.findFirst.mockResolvedValue({ id: 3 });
});

describe('Prisma towing requests', () => {
  it('lists only the requested driver requests with the legacy response shape', async () => {
    prismaMock.towingRequest.findMany.mockResolvedValue([makeTowing()]);

    const response = await callHandler('GET', '/api/towing?driver_id=2');

    expect(response.statusCode).toBe(200);
    expect(prismaMock.towingRequest.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { driverId: 2 },
    }));
    expect(response.body[0]).toMatchObject({
      driver_id: 2,
      kendaraan_id: 3,
      lokasi: 'Jl. Merdeka nomor 10',
      kendaraan: { plat_nomor: 'B1234CD' },
    });
    expect(response.body[0].driver.passwordHash).toBeUndefined();
  });

  it('trims and creates a valid towing request through Prisma', async () => {
    const response = await callHandler('POST', '/api/towing', {
      driver_id: 2,
      kendaraan_id: 3,
      lokasi: '  Jl. Merdeka nomor 10  ',
      catatan: '  Ban bocor  ',
    });

    expect(response.statusCode).toBe(201);
    expect(prismaMock.towingRequest.create).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        driverId: 2,
        vehicleId: 3,
        lokasi: 'Jl. Merdeka nomor 10',
        catatan: 'Ban bocor',
        status: 'Pending',
      },
    }));
  });

  it('rejects a vehicle that is not assigned to the driver', async () => {
    prismaMock.vehicle.findFirst.mockResolvedValue(null);

    const response = await callHandler('POST', '/api/towing', {
      driver_id: 2,
      kendaraan_id: 3,
      lokasi: 'Jl. Merdeka nomor 10',
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toMatch(/Kendaraan tidak ditemukan/);
    expect(prismaMock.towingRequest.create).not.toHaveBeenCalled();
  });

  it('cancels only a pending request owned by the requested driver', async () => {
    prismaMock.towingRequest.findUnique
      .mockResolvedValueOnce(makeTowing())
      .mockResolvedValueOnce(makeTowing({ status: 'Cancelled' }));

    const response = await callHandler('PATCH', '/api/towing/8/cancel?driver_id=2');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('Cancelled');
    expect(prismaMock.towingRequest.updateMany).toHaveBeenCalledWith({
      where: { id: 8, driverId: 2, status: 'Pending' },
      data: { status: 'Cancelled' },
    });
  });

  it('rejects cancellation after the request leaves Pending', async () => {
    prismaMock.towingRequest.findUnique.mockResolvedValue(makeTowing({ status: 'Approved' }));

    const response = await callHandler('PATCH', '/api/towing/8/cancel?driver_id=2');

    expect(response.statusCode).toBe(409);
    expect(prismaMock.towingRequest.updateMany).not.toHaveBeenCalled();
  });
});
