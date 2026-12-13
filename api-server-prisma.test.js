import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const prismaMock = vi.hoisted(() => ({
  repairReport: { findMany: vi.fn() },
  bill: { findMany: vi.fn() },
}));
const databaseMock = vi.hoisted(() => ({ readDatabase: vi.fn(), writeDatabase: vi.fn() }));

vi.mock('./api/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('./api/database.js', () => databaseMock);

import { app } from './api-server.js';
import { createAccessToken } from './api/auth-token.js';

const tokenFor = (id, role) => `Bearer ${createAccessToken({ id, role })}`;

beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-jwt-signing';
});

beforeEach(() => {
  vi.clearAllMocks();
  databaseMock.readDatabase.mockRejectedValue(new Error('Route should not read db.json'));
  prismaMock.repairReport.findMany.mockResolvedValue([]);
  prismaMock.bill.findMany.mockResolvedValue([]);
});

describe('Prisma repair and bill routes', () => {
  it('serves driver repair reports without reading db.json', async () => {
    const response = await request(app)
      .get('/api/kerusakan')
      .set('Authorization', tokenFor(7, 'Driver'));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(prismaMock.repairReport.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { driverId: 7 },
    }));
    expect(databaseMock.readDatabase).not.toHaveBeenCalled();
  });

  it('serves bills without reading db.json', async () => {
    const response = await request(app)
      .get('/api/bills')
      .set('Authorization', tokenFor(1, 'Admin'));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(prismaMock.bill.findMany).toHaveBeenCalled();
    expect(databaseMock.readDatabase).not.toHaveBeenCalled();
  });
});
