import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const prismaMock = vi.hoisted(() => ({
  user: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  vehicle: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  repairReport: { count: vi.fn(), findMany: vi.fn() },
  bill: { aggregate: vi.fn(), findMany: vi.fn() },
  fuelReceipt: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  towingRequest: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock('./api/prisma.js', () => ({ prisma: prismaMock }));

import { prisma } from './api/prisma.js';
import { app } from './api-server.js';
import { handleAuthRequest } from './api/auth.js';
import { createAccessToken } from './api/auth-token.js';
import { config } from './api/config.js';

function bearerToken(role, userId = 1) {
  return `Bearer ${createAccessToken({ id: userId, role })}`;
}

beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-jwt-signing';
});

beforeEach(() => {
  vi.clearAllMocks();
  prismaMock.user.count.mockResolvedValue(0);
  prismaMock.vehicle.count.mockResolvedValue(0);
  prismaMock.repairReport.count.mockResolvedValue(0);
  prismaMock.repairReport.findMany.mockResolvedValue([]);
  prismaMock.bill.aggregate.mockResolvedValue({ _sum: { nominal: null } });
  prismaMock.bill.findMany.mockResolvedValue([]);
  prismaMock.fuelReceipt.findMany.mockResolvedValue([]);
  prismaMock.fuelReceipt.findUnique.mockResolvedValue(null);
  prismaMock.fuelReceipt.create.mockResolvedValue(null);
  prismaMock.fuelReceipt.updateMany.mockResolvedValue({ count: 1 });
  prismaMock.towingRequest.findMany.mockResolvedValue([]);
  prismaMock.towingRequest.findUnique.mockResolvedValue(null);
  prismaMock.towingRequest.create.mockResolvedValue(null);
  prismaMock.towingRequest.updateMany.mockResolvedValue({ count: 1 });
  prisma.user.findFirst.mockResolvedValue(null);
  prisma.user.findMany.mockResolvedValue([]);
  prisma.user.findUnique.mockResolvedValue(null);
  prisma.user.create.mockImplementation(async ({ data }) => ({
    id: 21,
    ...data,
    gambar: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  }));
  prisma.vehicle.findMany.mockResolvedValue([]);
  prisma.vehicle.findFirst.mockResolvedValue(null);
  prisma.vehicle.findUnique.mockResolvedValue(null);
  prisma.vehicle.create.mockImplementation(async ({ data }) => ({
    id: 15,
    ...data,
    platNomor: data.platNomor,
    status: 'Normal',
    gambar: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    driver: null,
  }));
});

describe('API foundation', () => {
  it('issues a JWT after valid demo credentials', async () => {
    const response = {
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

    const passwordHash = await bcrypt.hash('DRV12345', 4);
    prisma.user.findFirst.mockResolvedValueOnce({
      id: 21,
      role: 'Driver',
      username: 'driver_test',
      passwordHash,
      gambar: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });

    await handleAuthRequest(
      {
        method: 'POST',
        body: { role: 'Driver', username: 'driver_test', key: 'DRV12345' },
      },
      response,
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.key).toBeUndefined();
    expect(jwt.verify(response.body.accessToken, process.env.JWT_SECRET).sub).toBe('21');
  });

  it('exposes a health endpoint', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('serves the OpenAPI document', async () => {
    const response = await request(app).get('/api-docs.json');

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
    expect(response.body.components.securitySchemes.bearerAuth.scheme).toBe('bearer');
    expect(response.body.paths['/api/auth/login'].post.security).toEqual([]);
  });

  it('returns repair advice from the Groq integration', async () => {
    process.env.GROQ_API_KEY = 'test-groq-key';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Periksa ban dan hentikan kendaraan jika ada suara tidak normal.' } }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await request(app)
      .post('/api/ai/repair-advice')
      .set('Authorization', bearerToken('Driver'))
      .send({ description: 'Mobil mengeluarkan bunyi saat berbelok dan terasa getaran.' });

    expect(response.status).toBe(200);
    expect(response.body.advice).toContain('Periksa ban');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.groq.com/openai/v1/chat/completions',
      expect.objectContaining({ method: 'POST' }),
    );
    vi.unstubAllGlobals();
  });

  it('returns a consistent 404 response for unknown endpoints', async () => {
    const response = await request(app)
      .get('/api/not-found')
      .set('Authorization', bearerToken('Admin'));

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Endpoint tidak ditemukan' });
  });

  it('requires a JWT for protected endpoints', async () => {
    const response = await request(app).get('/api/dashboard');

    expect(response.status).toBe(401);
  });

  it('keeps login public and rejects invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ role: 'Admin', username: 'unknown_user', key: 'ABC12345' });

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Username/);
  });

  it('blocks drivers from admin endpoints', async () => {
    const response = await request(app)
      .get('/api/dashboard')
      .set('Authorization', bearerToken('Driver'));

    expect(response.status).toBe(403);
  });

  it('routes authorized requests to existing handlers', async () => {
    const response = await request(app)
      .get('/api/dashboard')
      .set('Authorization', bearerToken('Admin'));

    expect(response.status).toBe(200);
    expect(response.body.stats).toBeDefined();
  });

  it('builds dashboard stats, six-month chart, and recent activities from Prisma', async () => {
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 10, 12);
    const olderMonth = new Date(now.getFullYear(), now.getMonth() - 2, 10, 12);
    const chartReports = [
      { createdAt: currentMonth, status: 'Normal' },
      { createdAt: currentMonth, status: 'Pending' },
      { createdAt: olderMonth, status: 'Normal' },
    ];
    const activityReports = [
      {
        id: 11,
        createdAt: new Date(now.getTime() - 60_000),
        driver: { username: 'driver_a' },
        vehicle: { merek: 'Avanza' },
      },
    ];
    prismaMock.user.count.mockImplementation(({ where }) => (
      Promise.resolve(where.role === 'Driver' ? 4 : 2)
    ));
    prismaMock.vehicle.count.mockImplementation(({ where } = {}) => (
      Promise.resolve(!where ? 8 : where.status === 'Normal' ? 6 : 2)
    ));
    prismaMock.repairReport.count.mockImplementation(({ where } = {}) => (
      Promise.resolve(where?.status === 'Pending' ? 1 : where?.status === 'Normal' ? 2 : 3)
    ));
    prismaMock.repairReport.findMany.mockImplementation((query) => (
      Promise.resolve(query.where?.createdAt ? chartReports : activityReports)
    ));
    prismaMock.bill.aggregate.mockResolvedValue({ _sum: { nominal: 425000 } });
    prismaMock.bill.findMany.mockResolvedValue([{
      id: 12,
      nominal: 125000,
      createdAt: new Date(now.getTime() - 120_000),
      mechanic: { username: 'mekanik_a' },
    }]);
    prismaMock.fuelReceipt.findMany.mockResolvedValue([{
      id: 13,
      createdAt: new Date(now.getTime() - 180_000),
      driver: { username: 'driver_b' },
    }]);
    prismaMock.towingRequest.findMany.mockResolvedValue([{
      id: 14,
      createdAt: new Date(now.getTime() - 240_000),
      driver: { username: 'driver_c' },
    }]);

    const response = await request(app)
      .get('/api/dashboard')
      .set('Authorization', bearerToken('Admin'));

    expect(response.status).toBe(200);
    expect(response.body.stats).toEqual({
      total_kendaraan: 8,
      total_driver: 4,
      total_mekanik: 2,
      kendaraan_normal: 6,
      kendaraan_perbaikan: 2,
      total_pengajuan: 3,
      perbaikan_selesai: 2,
      pending_kerusakan: 1,
      total_bill: 425000,
    });
    expect(response.body.chartData).toHaveLength(6);
    expect(response.body.chartData[3]).toMatchObject({ pengajuan: 1, selesai: 1 });
    expect(response.body.chartData[5]).toMatchObject({ pengajuan: 2, selesai: 1 });
    expect(response.body.activities.map((activity) => activity.id)).toEqual([
      'kerusakan-11',
      'bill-12',
      'bensin-13',
      'towing-14',
    ]);
    expect(response.body.activities[0].message).toContain('driver_a mengajukan perbaikan Avanza');
    expect(response.body.activities[1].message).toContain('mekanik_a submit bill');
  });

  it('scopes driver list requests to the authenticated user', async () => {
    const response = await request(app)
      .get('/api/towing')
      .set('Authorization', bearerToken('Driver'));

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(prisma.towingRequest.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { driverId: 1 },
    }));
  });

  it('limits driver vehicle lists to their assigned vehicles', async () => {
    const response = await request(app)
      .get('/api/kendaraans')
      .set('Authorization', bearerToken('Driver'));

    expect(response.status).toBe(200);
    expect(response.body.every((vehicle) => vehicle.driver_id === 1)).toBe(true);
    expect(prisma.vehicle.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ driverId: 1 }),
    }));
  });

  it('creates users with hashed access keys and does not return the key', async () => {
    const response = await request(app)
      .post('/api/users')
      .set('Authorization', bearerToken('Admin'))
      .send({ username: 'new_driver', role: 'Driver', key: 'DRV12345' });
    const createData = prisma.user.create.mock.calls[0][0].data;

    expect(response.status).toBe(201);
    expect(response.body.key).toBeUndefined();
    expect(response.body.passwordHash).toBeUndefined();
    expect(await bcrypt.compare('DRV12345', createData.passwordHash)).toBe(true);
  });

  it('rejects duplicate access keys', async () => {
    prisma.user.findMany.mockResolvedValueOnce([{
      passwordHash: await bcrypt.hash('DRV12345', 4),
    }]);

    const response = await request(app)
      .post('/api/users')
      .set('Authorization', bearerToken('Admin'))
      .send({ username: 'new_driver', role: 'Driver', key: 'DRV12345' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/Key sudah digunakan/);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('does not expose access-key hashes in the user list', async () => {
    prisma.user.findMany.mockResolvedValueOnce([{
      id: 21,
      username: 'driver_test',
      role: 'Driver',
      passwordHash: 'stored-hash',
      gambar: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    }]);

    const response = await request(app)
      .get('/api/users')
      .set('Authorization', bearerToken('Admin'));

    expect(response.status).toBe(200);
    expect(response.body[0].key).toBeUndefined();
    expect(response.body[0].passwordHash).toBeUndefined();
    expect(response.body[0].created_at).toBe('2026-01-01T00:00:00.000Z');
  });

  it('creates vehicles through Prisma and returns the legacy API shape', async () => {
    prisma.user.findFirst.mockResolvedValueOnce({ id: 2 });
    const response = await request(app)
      .post('/api/kendaraans')
      .set('Authorization', bearerToken('Admin'))
      .send({ merek: 'Toyota Avanza', plat_nomor: 'B 1234 XYZ', driver_id: 2 });

    expect(response.status).toBe(201);
    expect(response.body.plat_nomor).toBe('B 1234 XYZ');
    expect(response.body.driver_id).toBe(2);
    expect(prisma.vehicle.create).toHaveBeenCalledWith(expect.objectContaining({
      data: { merek: 'Toyota Avanza', platNomor: 'B 1234 XYZ', driverId: 2 },
    }));
  });

  it('rejects an invalid vehicle driver id before querying the database', async () => {
    const response = await request(app)
      .post('/api/kendaraans')
      .set('Authorization', bearerToken('Admin'))
      .send({ merek: 'Toyota Avanza', plat_nomor: 'B 1234 XYZ', driver_id: 'bukan-id' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/Driver tidak ditemukan/);
    expect(prisma.user.findFirst).not.toHaveBeenCalled();
  });

  it('validates towing input and returns a client error', async () => {
    const response = await request(app)
      .post('/api/towing')
      .set('Authorization', bearerToken('Driver'))
      .send({ driver_id: 1, kendaraan_id: 1, lokasi: 'Singkat' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/lokasi/);
  });

  it('creates fuel receipts using the authenticated driver identity', async () => {
    const createdAt = new Date('2026-12-10T10:00:00.000Z');
    prisma.user.findFirst.mockResolvedValue({ id: 1 });
    prisma.vehicle.findFirst.mockResolvedValue({ id: 2 });
    prisma.fuelReceipt.create.mockResolvedValue({
      id: 3,
      driverId: 1,
      vehicleId: 2,
      nominal: 25000,
      gambar: null,
      status: 'Pending',
      createdAt,
      driver: { id: 1, username: 'driver_a', role: 'Driver', gambar: null, createdAt },
      vehicle: {
        id: 2,
        merek: 'Avanza',
        platNomor: 'B1234CD',
        status: 'Normal',
        driverId: 1,
        gambar: null,
        createdAt,
      },
    });

    const response = await request(app)
      .post('/api/bensin')
      .set('Authorization', bearerToken('Driver'))
      .send({
        kendaraan_id: 2,
        nominal: 25000,
        gambar: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
      });

    expect(response.status).toBe(201);
    expect(response.body.driver_id).toBe(1);
    expect(prisma.fuelReceipt.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ driverId: 1, vehicleId: 2 }),
    }));
  });

  it('creates towing requests using the authenticated driver identity', async () => {
    const createdAt = new Date('2026-12-10T10:00:00.000Z');
    prisma.user.findFirst.mockResolvedValue({ id: 1 });
    prisma.vehicle.findFirst.mockResolvedValue({ id: 2 });
    prisma.towingRequest.create.mockResolvedValue({
      id: 3,
      driverId: 1,
      vehicleId: 2,
      lokasi: 'Jl. Merdeka nomor 10',
      catatan: '',
      status: 'Pending',
      createdAt,
      driver: { id: 1, username: 'driver_a', role: 'Driver', gambar: null, createdAt },
      vehicle: {
        id: 2,
        merek: 'Avanza',
        platNomor: 'B1234CD',
        status: 'Normal',
        driverId: 1,
        gambar: null,
        createdAt,
      },
    });

    const response = await request(app)
      .post('/api/towing')
      .set('Authorization', bearerToken('Driver'))
      .send({ kendaraan_id: 2, lokasi: 'Jl. Merdeka nomor 10' });

    expect(response.status).toBe(201);
    expect(response.body.driver_id).toBe(1);
    expect(prisma.towingRequest.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ driverId: 1, vehicleId: 2 }),
    }));
  });

  it('reports missing Groq configuration instead of returning a fake result', async () => {
    vi.stubEnv('GROQ_API_KEY', '');
    try {
      const response = await request(app)
        .post('/api/ai/repair-advice')
        .set('Authorization', bearerToken('Driver'))
        .send({ description: 'Mesin kendaraan mengeluarkan suara berisik saat dinyalakan' });

      expect(response.status).toBe(503);
      expect(response.body.message).toMatch(/GROQ_API_KEY/);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('sends repair descriptions to Groq and returns the generated advice', async () => {
    const description = 'Mesin kendaraan mengeluarkan suara berisik saat dinyalakan';
    const fetchMock = vi.fn(async (_url, options) => {
      const payload = JSON.parse(options.body);
      expect(payload.messages[1].content).toBe(description);
      return {
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'Matikan kendaraan dan minta pemeriksaan mekanik.' } }] }),
      };
    });

    vi.stubEnv('GROQ_API_KEY', 'test-groq-key');
    vi.stubGlobal('fetch', fetchMock);
    try {
      const response = await request(app)
        .post('/api/ai/repair-advice')
        .set('Authorization', bearerToken('Driver'))
        .send({ description });

      expect(response.status).toBe(200);
      expect(response.body.advice).toMatch(/pemeriksaan mekanik/);
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });

  it('returns a client error for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(response.status).toBe(400);
    expect(response.body.message).toBeTruthy();
  });

  it('allows the configured frontend origin through CORS', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', config.corsOrigins[0]);

    expect(response.headers['access-control-allow-origin']).toBe(config.corsOrigins[0]);
  });
});
