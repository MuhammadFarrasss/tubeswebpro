import jwt from 'jsonwebtoken';

const ISSUER = 'sagara-api';
const AUDIENCE = 'sagara-web';
const TOKEN_TTL = '1h';
const USER_ROLES = ['Admin', 'Driver', 'Mekanik'];

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT_SECRET wajib diisi dengan minimal 32 karakter');
  }
  return secret;
}

export function createAccessToken(user) {
  return jwt.sign(
    { role: user.role },
    getSecret(),
    {
      algorithm: 'HS256',
      audience: AUDIENCE,
      expiresIn: TOKEN_TTL,
      issuer: ISSUER,
      subject: String(user.id),
    },
  );
}

export function authenticateToken(request, response, next) {
  const authorization = request.get('authorization') || '';
  const [, token] = authorization.match(/^Bearer\s+(.+)$/i) || [];

  if (!token) {
    response.status(401).json({ message: 'Token autentikasi wajib dikirim' });
    return;
  }

  try {
    const claims = jwt.verify(token, getSecret(), {
      algorithms: ['HS256'],
      audience: AUDIENCE,
      issuer: ISSUER,
    });
    const userId = Number(claims.sub);

    if (!Number.isInteger(userId) || userId < 1 || !USER_ROLES.includes(claims.role)) {
      response.status(401).json({ message: 'Token autentikasi tidak valid' });
      return;
    }

    request.auth = { userId, role: claims.role };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
      response.status(401).json({ message: 'Token autentikasi tidak valid atau kedaluwarsa' });
      return;
    }
    next(error);
  }
}

export function authorizeApiRequest(request, response, next) {
  const { userId, role } = request.auth;
  const path = new URL(request.originalUrl, 'http://localhost').pathname;
  const method = request.method;
  const payload = request.body || {};
  const query = request.query;

  if (role === 'Admin') {
    next();
    return;
  }

  if (role === 'Driver') {
    const driverResources = ['/api/kerusakan', '/api/bensin', '/api/towing'];
    const isDriverResource = driverResources.some((resource) => (
      path === resource || path.startsWith(`${resource}/`)
    ));
    const isVehicleList = path === '/api/kendaraans' && method === 'GET';
    const isAiAdvice = path === '/api/ai/repair-advice' && method === 'POST';
    const allowedMethod = isVehicleList || isAiAdvice || method === 'GET' || method === 'POST'
      || (method === 'PATCH' && /\/cancel$/.test(path));

    if ((!isDriverResource && !isVehicleList && !isAiAdvice) || !allowedMethod) {
      response.status(403).json({ message: 'Role Driver tidak memiliki akses ke endpoint ini' });
      return;
    }

    const requestedDriverId = payload.driver_id ?? query.driver_id;
    if (requestedDriverId !== undefined && Number(requestedDriverId) !== userId) {
      response.status(403).json({ message: 'Tidak dapat mengakses data driver lain' });
      return;
    }

    next();
    return;
  }

  if (role === 'Mekanik') {
    const isAiAdvice = path === '/api/ai/repair-advice' && method === 'POST';
    const isRepairList = path === '/api/kerusakan' && method === 'GET';
    const isRepairCompletion = /^\/api\/kerusakan\/\d+\/complete$/.test(path) && method === 'PATCH';
    const isBillList = path === '/api/bills' && method === 'GET';
    const isBillCreation = path === '/api/bills' && method === 'POST';

    if (isAiAdvice) {
      next();
      return;
    }

    if (isRepairList || isRepairCompletion || isBillList) {
      const mechanicId = query.mekanik_id ?? payload.mekanik_id;
      if (mechanicId !== undefined && Number(mechanicId) !== userId) {
        response.status(403).json({ message: 'Tidak dapat mengakses tugas mekanik lain' });
        return;
      }

      next();
      return;
    }

    if (isBillCreation && Number(payload.mekanik_id) === userId) {
      next();
      return;
    }
  }

  response.status(403).json({ message: 'Role tidak memiliki akses ke endpoint ini' });
}
