import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const prismaMock = vi.hoisted(() => ({
  user: { count: vi.fn() },
  vehicle: { count: vi.fn() },
  repairReport: { count: vi.fn(), findMany: vi.fn() },
  bill: { aggregate: vi.fn(), findMany: vi.fn() },
  fuelReceipt: { findMany: vi.fn() },
  towingRequest: { findMany: vi.fn() },
}));

vi.mock('./api/prisma.js', () => ({ prisma: prismaMock }));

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
  prismaMock.towingRequest.findMany.mockResolvedValue([]);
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

    await handleAuthRequest(
      {
        method: 'POST',
        body: { role: 'Driver', username: 'driver_test', key: 'DRV12345' },
      },
      response,
      null,
      {
        users: [{
          id: 21,
          role: 'Driver',
          username: 'driver_test',
          key: 'DRV12345',
          gambar: null,
          created_at: '2026-01-01T00:00:00.000Z',
        }],
      },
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
    prismaMock.repairReport.count.mockResolvedValue(3);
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
      pending_kerusakan: 3,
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
  });

  it('limits driver vehicle lists to their assigned vehicles', async () => {
    const response = await request(app)
      .get('/api/kendaraans')
      .set('Authorization', bearerToken('Driver'));

    expect(response.status).toBe(200);
    expect(response.body.every((vehicle) => vehicle.driver_id === 1)).toBe(true);
  });

  it('validates towing input and returns a client error', async () => {
    const response = await request(app)
      .post('/api/towing')
      .set('Authorization', bearerToken('Driver'))
      .send({ driver_id: 1, kendaraan_id: 1, lokasi: 'Singkat' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/lokasi/);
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
