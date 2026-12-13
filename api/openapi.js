const jsonResponse = {
  description: 'JSON response',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        additionalProperties: true,
      },
    },
  },
};

function operation(summary, tag, method) {
  return {
    summary,
    tags: [tag],
    ...(method === 'post' || method === 'put' || method === 'patch'
      ? {
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  additionalProperties: true,
                },
              },
            },
          },
        }
      : {}),
    responses: {
      200: jsonResponse,
      ...(method === 'post' ? { 201: jsonResponse } : {}),
      400: { description: 'Request tidak valid' },
      404: { description: 'Data atau endpoint tidak ditemukan' },
      405: { description: 'HTTP method tidak diizinkan' },
      500: { description: 'Kesalahan server' },
    },
  };
}

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Sagara Vehicle Operations API',
    version: '1.0.0',
    description: 'Dokumentasi API untuk aplikasi Sagara Daily Checkup.',
  },
  servers: [{ url: '/', description: 'Current API server' }],
  paths: {
    '/health': {
      get: {
        summary: 'Memeriksa status server API',
        tags: ['Health'],
        responses: { 200: jsonResponse },
      },
    },
    '/api/auth/login': {
      post: {
        ...operation('Login pengguna', 'Authentication', 'post'),
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['role', 'username', 'key'],
                properties: {
                  role: { type: 'string', enum: ['Admin', 'Driver', 'Mekanik'] },
                  username: { type: 'string' },
                  key: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: jsonResponse,
          400: { description: 'Request tidak valid' },
          401: { description: 'Kredensial tidak valid' },
        },
      },
    },
    '/api/users': {
      get: operation('Daftar pengguna', 'Users', 'get'),
      post: operation('Membuat pengguna', 'Users', 'post'),
    },
    '/api/users/{id}': {
      put: operation('Memperbarui pengguna', 'Users', 'put'),
      delete: operation('Menghapus pengguna', 'Users', 'delete'),
    },
    '/api/kendaraans': {
      get: operation('Daftar kendaraan', 'Vehicles', 'get'),
      post: operation('Membuat kendaraan', 'Vehicles', 'post'),
    },
    '/api/kendaraans/{id}': {
      put: operation('Memperbarui kendaraan', 'Vehicles', 'put'),
      delete: operation('Menghapus kendaraan', 'Vehicles', 'delete'),
    },
    '/api/kerusakan': {
      get: operation('Daftar laporan kerusakan', 'Repairs', 'get'),
      post: operation('Membuat laporan kerusakan', 'Repairs', 'post'),
    },
    '/api/kerusakan/{id}/approve': {
      patch: operation('Menyetujui dan menugaskan laporan', 'Repairs', 'patch'),
    },
    '/api/kerusakan/{id}/complete': {
      patch: operation('Menyelesaikan perbaikan', 'Repairs', 'patch'),
    },
    '/api/kerusakan/{id}/cancel': {
      patch: operation('Membatalkan laporan kerusakan', 'Repairs', 'patch'),
    },
    '/api/bills': {
      get: operation('Daftar bill perbaikan', 'Bills', 'get'),
      post: operation('Membuat bill perbaikan', 'Bills', 'post'),
    },
    '/api/bensin': {
      get: operation('Daftar struk bensin', 'Fuel', 'get'),
      post: operation('Membuat struk bensin', 'Fuel', 'post'),
    },
    '/api/bensin/{id}/cancel': {
      patch: operation('Membatalkan struk bensin', 'Fuel', 'patch'),
    },
    '/api/towing': {
      get: operation('Daftar permintaan towing', 'Towing', 'get'),
      post: operation('Membuat permintaan towing', 'Towing', 'post'),
    },
    '/api/towing/{id}/cancel': {
      patch: operation('Membatalkan permintaan towing', 'Towing', 'patch'),
    },
    '/api/dashboard': {
      get: operation('Ringkasan dashboard admin', 'Dashboard', 'get'),
    },
  },
};
