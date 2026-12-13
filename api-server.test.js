import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from './api-server.js';
import { config } from './api/config.js';

describe('API foundation', () => {
  it('exposes a health endpoint', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('serves the OpenAPI document', async () => {
    const response = await request(app).get('/api-docs.json');

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
    expect(response.body.paths['/api/auth/login']).toBeDefined();
  });

  it('returns a consistent 404 response for unknown endpoints', async () => {
    const response = await request(app).get('/api/not-found');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Endpoint tidak ditemukan' });
  });

  it('passes existing API requests to their route handlers', async () => {
    const response = await request(app).get('/api/kendaraans');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('passes parsed JSON bodies to existing API handlers', async () => {
    const response = await request(app)
      .post('/api/kendaraans')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/Merek dan plat nomor/);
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
