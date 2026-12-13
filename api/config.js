import 'dotenv/config';

const DEFAULT_CORS_ORIGINS = ['http://localhost:5173'];

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT atau API_PORT harus berupa angka antara 1 dan 65535');
  }
  return port;
}

function parseCorsOrigins(value) {
  const origins = value
    ? value.split(',').map((origin) => origin.trim()).filter(Boolean)
    : DEFAULT_CORS_ORIGINS;

  for (const origin of origins) {
    let parsedOrigin;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      throw new Error(`CORS_ORIGINS berisi origin yang tidak valid: ${origin}`);
    }

    if (!['http:', 'https:'].includes(parsedOrigin.protocol)
      || parsedOrigin.origin !== origin) {
      throw new Error(`CORS_ORIGINS harus berisi origin HTTP/HTTPS tanpa path: ${origin}`);
    }
  }

  return origins;
}

export const config = {
  port: parsePort(process.env.PORT || process.env.API_PORT || '3001'),
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS || ''),
};
