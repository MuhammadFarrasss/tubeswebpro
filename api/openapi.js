const response = {
  description: 'JSON response',
  content: {
    'application/json': {
      schema: { type: 'object', additionalProperties: true },
    },
  },
};

function operation(summary, tag, body = false) {
  return {
    summary,
    tags: [tag],
    security: [{ bearerAuth: [] }],
    ...(body
      ? {
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { type: 'object', additionalProperties: true },
              },
            },
          },
        }
      : {}),
    responses: {
      200: response,
      201: response,
      400: { description: 'Request tidak valid' },
      401: { description: 'Belum terautentikasi' },
      403: { description: 'Tidak memiliki izin' },
      404: { description: 'Data atau endpoint tidak ditemukan' },
      405: { description: 'HTTP method tidak diizinkan' },
      409: { description: 'Konflik status data' },
      413: { description: 'Request terlalu besar' },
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
        responses: { 200: response },
      },
    },
    '/api/auth/login': {
      post: {
        ...operation('Login pengguna', 'Authentication', true),
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['role', 'username', 'key'],
                properties: {
                  role: { type: 'string', enum: ['Admin', 'Driver', 'Mekanik'] },
                  username: { type: 'string', minLength: 3, maxLength: 32 },
                  key: { type: 'string', minLength: 8, maxLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          200: response,
          400: { description: 'Request tidak valid' },
          401: { description: 'Kredensial tidak valid' },
        },
      },
    },
    '/api/users': {
      get: operation('Daftar pengguna', 'Users'),
      post: operation('Membuat pengguna', 'Users', true),
    },
    '/api/users/{id}': {
      put: operation('Memperbarui pengguna', 'Users', true),
      delete: operation('Menghapus pengguna', 'Users'),
    },
    '/api/kendaraans': {
      get: operation('Daftar kendaraan', 'Vehicles'),
      post: operation('Membuat kendaraan', 'Vehicles', true),
    },
    '/api/kendaraans/{id}': {
      put: operation('Memperbarui kendaraan', 'Vehicles', true),
      delete: operation('Menghapus kendaraan', 'Vehicles'),
    },
    '/api/kerusakan': {
      get: operation('Daftar laporan kerusakan', 'Repairs'),
      post: operation('Membuat laporan kerusakan', 'Repairs', true),
    },
    '/api/kerusakan/{id}/approve': {
      patch: operation('Menyetujui dan menugaskan laporan', 'Repairs', true),
    },
    '/api/kerusakan/{id}/complete': {
      patch: operation('Menyelesaikan perbaikan', 'Repairs'),
    },
    '/api/kerusakan/{id}/cancel': {
      patch: operation('Membatalkan laporan kerusakan', 'Repairs'),
    },
    '/api/bills': {
      get: operation('Daftar bill perbaikan', 'Bills'),
      post: operation('Membuat bill perbaikan', 'Bills', true),
    },
    '/api/bensin': {
      get: operation('Daftar struk bensin', 'Fuel'),
      post: operation('Membuat struk bensin', 'Fuel', true),
    },
    '/api/bensin/{id}/cancel': {
      patch: operation('Membatalkan struk bensin', 'Fuel'),
    },
    '/api/towing': {
      get: operation('Daftar permintaan towing', 'Towing'),
      post: operation('Membuat permintaan towing', 'Towing', true),
    },
    '/api/towing/{id}/cancel': {
      patch: operation('Membatalkan permintaan towing', 'Towing'),
    },
    '/api/dashboard': {
      get: operation('Ringkasan dashboard admin', 'Dashboard'),
    },
    '/api/ai/repair-advice': {
      post: {
        ...operation('Meminta saran awal untuk deskripsi kerusakan', 'AI', true),
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['description'],
                properties: {
                  description: { type: 'string', minLength: 10, maxLength: 1200 },
                },
              },
            },
          },
        },
        responses: {
          200: response,
          400: { description: 'Deskripsi tidak valid' },
          401: { description: 'Belum terautentikasi' },
          502: { description: 'Layanan AI tidak tersedia' },
          503: { description: 'Integrasi AI belum dikonfigurasi' },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
};
