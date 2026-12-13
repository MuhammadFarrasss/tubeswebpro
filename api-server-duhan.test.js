import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const prismaMock = vi.hoisted(() => ({
  user: { findFirst: vi.fn() },
  vehicle: { findFirst: vi.fn() },
  repairReport: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));
const databaseMock = vi.hoisted(() => ({ readDatabase: vi.fn(), writeDatabase: vi.fn() }));

vi.mock('./api/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('./api/database.js', () => databaseMock);

import { app } from './api-server.js';
import { createAccessToken } from './api/auth-token.js';

const driverToken = () => `Bearer ${createAccessToken({ id: 7, role: 'Driver' })}`;
const createdAt = new Date('2026-12-10T10:00:00.000Z');
const driver = {
  id: 7,
  username: 'driver_a',
  role: 'Driver',
  gambar: null,
  createdAt,
};
const vehicle = {
  id: 3,
  merek: 'Avanza',
  platNomor: 'B1234CD',
  status: 'Normal',
  driverId: 7,
  gambar: null,
  createdAt,
};

function makeReport(overrides = {}) {
  return {
    id: 20,
    driverId: 7,
    vehicleId: 3,
    mechanicId: null,
    status: 'Pending',
    isAccept: false,
    catatan: 'Mesin berbunyi',
    kendala: [{ name: 'Mesin', description: '' }],
    gambar: null,
    createdAt,
    driver,
    mechanic: null,
    vehicle,
    ...overrides,
  };
}

beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-jwt-signing';
});

beforeEach(() => {
  vi.clearAllMocks();
  databaseMock.readDatabase.mockRejectedValue(new Error('Driver report routes must not read db.json'));
  prismaMock.user.findFirst.mockResolvedValue(null);
  prismaMock.vehicle.findFirst.mockResolvedValue(null);
  prismaMock.repairReport.findMany.mockResolvedValue([]);
  prismaMock.repairReport.findUnique.mockResolvedValue(null);
  prismaMock.repairReport.create.mockResolvedValue(makeReport());
  prismaMock.repairReport.update.mockResolvedValue(makeReport({ status: 'Cancelled' }));
});

describe('Driver repair report API', () => {
  it('rejects a driver trying to submit a report for another account', async () => {
    const response = await request(app)
      .post('/api/kerusakan')
      .set('Authorization', driverToken())
      .send({
        driver_id: 8,
        kendaraan_id: 3,
        catatan: 'Mesin berbunyi',
        kendala: [{ name: 'Mesin' }],
      });

    expect(response.status).toBe(403);
    expect(prismaMock.repairReport.create).not.toHaveBeenCalled();
    expect(databaseMock.readDatabase).not.toHaveBeenCalled();
  });

  it('creates a report for the authenticated driver and assigned vehicle', async () => {
    prismaMock.user.findFirst.mockResolvedValue(driver);
    prismaMock.vehicle.findFirst.mockResolvedValue(vehicle);
    prismaMock.repairReport.create.mockResolvedValue(makeReport());

    const response = await request(app)
      .post('/api/kerusakan')
      .set('Authorization', driverToken())
      .send({
        kendaraan_id: 3,
        catatan: 'Mesin berbunyi',
        kendala: [{ name: 'Mesin' }],
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      driver_id: 7,
      kendaraan_id: 3,
      status: 'Pending',
    });
    expect(prismaMock.repairReport.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ driverId: 7 }),
    }));
    expect(databaseMock.readDatabase).not.toHaveBeenCalled();
  });

  it('does not create a report for a vehicle assigned to another driver', async () => {
    prismaMock.user.findFirst.mockResolvedValue(driver);

    const response = await request(app)
      .post('/api/kerusakan')
      .set('Authorization', driverToken())
      .send({
        kendaraan_id: 99,
        catatan: 'Mesin berbunyi',
        kendala: [{ name: 'Mesin' }],
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/Kendaraan/);
    expect(prismaMock.repairReport.create).not.toHaveBeenCalled();
  });

  it('lets a driver cancel only their own pending report', async () => {
    prismaMock.repairReport.findUnique.mockResolvedValue(makeReport());
    prismaMock.repairReport.update.mockResolvedValue(makeReport({ status: 'Cancelled' }));

    const response = await request(app)
      .patch('/api/kerusakan/20/cancel')
      .set('Authorization', driverToken());

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Cancelled');
    expect(prismaMock.repairReport.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 20 },
      data: { status: 'Cancelled' },
    }));
    expect(databaseMock.readDatabase).not.toHaveBeenCalled();
  });
});
