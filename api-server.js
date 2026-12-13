import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { config } from './api/config.js';
import { openApiDocument } from './api/openapi.js';
import { authenticateToken, authorizeApiRequest } from './api/auth-token.js';
import { handleAiRequest, aiRoute } from './api/ai.js';
import { readDatabase } from './api/database.js';
import { handleVehicleRequest, vehicleRoute } from './api/vehicles.js';
import { handleFuelRequest, fuelRoute } from './api/fuel.js';
import { handleTowingRequest, towingRoute } from './api/towing.js';
import { handleRepairRequest, repairRoute } from './api/repairs.js';
import { handleBillRequest, billRoute } from './api/bills.js';
import { handleUserRequest, userRoute } from './api/users.js';
import { handleAuthRequest, authRoute } from './api/auth.js';
import { handleDashboardRequest, dashboardRoute } from './api/dashboard.js';

const routes = [
  { pattern: vehicleRoute, handle: handleVehicleRequest, requiresDatabase: false },
  { pattern: fuelRoute, handle: handleFuelRequest, requiresDatabase: false },
  { pattern: towingRoute, handle: handleTowingRequest, requiresDatabase: false },
  { pattern: repairRoute, handle: handleRepairRequest, requiresDatabase: false },
  { pattern: billRoute, handle: handleBillRequest, requiresDatabase: false },
  { pattern: userRoute, handle: handleUserRequest, requiresDatabase: false },
  { pattern: authRoute, handle: handleAuthRequest, requiresDatabase: false },
  { pattern: dashboardRoute, handle: handleDashboardRequest, requiresDatabase: false },
  { pattern: aiRoute, handle: handleAiRequest, requiresDatabase: false },
];

export const app = express();

app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || config.corsOrigins.includes(origin));
  },
}));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.get('/api-docs.json', (_request, response) => {
  response.status(200).json(openApiDocument);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use('/api', (request, response, next) => {
  if (request.path === '/auth/login' && request.method === 'POST') {
    next();
    return;
  }

  authenticateToken(request, response, (error) => {
    if (error) {
      next(error);
      return;
    }
    authorizeApiRequest(request, response, next);
  });
});

app.use(async (request, response, next) => {
  try {
    const url = new URL(request.originalUrl, `http://${request.headers.host || 'localhost'}`);
    const route = routes
      .map((item) => ({ ...item, match: url.pathname.match(item.pattern) }))
      .find((item) => item.match);

    if (!route) {
      response.status(404).json({ message: 'Endpoint tidak ditemukan' });
      return;
    }

    if (request.auth?.role === 'Driver' && request.method === 'GET'
      && /^\/api\/(kerusakan|bensin|towing|kendaraans)$/.test(url.pathname)
      && !url.searchParams.has('driver_id')) {
      url.searchParams.set('driver_id', String(request.auth.userId));
    }
    if (request.auth?.role === 'Driver'
      && request.method === 'POST'
      && /^\/api\/(kerusakan|bensin|towing)$/.test(url.pathname)) {
      if (request.body === undefined) {
        request.body = { driver_id: request.auth.userId };
      } else if (request.body && typeof request.body === 'object' && !Array.isArray(request.body)) {
        request.body = { ...request.body, driver_id: request.auth.userId };
      }
    }
    if (request.auth?.role === 'Driver'
      && request.method === 'PATCH'
      && /^\/api\/(kerusakan|bensin|towing)\/\d+\/cancel$/.test(url.pathname)
      && !url.searchParams.has('driver_id')) {
      url.searchParams.set('driver_id', String(request.auth.userId));
    }
    if (request.auth?.role === 'Mekanik'
      && /^\/api\/kerusakan(?:\/\d+\/complete)?$/.test(url.pathname)
      && !url.searchParams.has('mekanik_id')) {
      url.searchParams.set('mekanik_id', String(request.auth.userId));
    }

    const database = route.requiresDatabase === false ? null : await readDatabase();
    await route.handle(request, response, url, database, route.match);
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const prismaErrors = {
    P2002: { status: 409, message: 'Data dengan nilai tersebut sudah digunakan' },
    P2003: { status: 409, message: 'Data masih terhubung dengan data lain' },
    P2014: { status: 409, message: 'Relasi data tidak dapat dihapus' },
    P2025: { status: 404, message: 'Data tidak ditemukan' },
  };
  const prismaError = prismaErrors[error.code];
  const status = prismaError?.status
    || (Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 500);
  const message = prismaError?.message || (status === 500
    ? 'Terjadi kesalahan pada server API'
    : error.message);

  if (status === 500) {
    console.error('API error:', error);
  }

  response.status(status).json({ message });
});

export function startServer() {
  return app.listen(config.port, () => {
    console.log(`API berjalan di http://localhost:${config.port}`);
    console.log(`Dokumentasi API tersedia di http://localhost:${config.port}/api-docs`);
  });
}

const currentFile = process.argv[1] ? resolve(process.argv[1]) : '';
if (currentFile && fileURLToPath(import.meta.url) === currentFile) {
  startServer();
}
