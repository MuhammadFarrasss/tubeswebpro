import { readObjectBody, respond } from './http.js';
import { createAccessToken } from './auth-token.js';
import { loginDto, parseDto } from './dto.js';
import { prisma } from './prisma.js';
import bcrypt from 'bcryptjs';

export const authRoute = /^\/api\/auth\/login$/;

export async function handleAuthRequest(request, response) {
  if (request.method !== 'POST') {
    respond(response, 405, { message: 'Method tidak diizinkan' });
    return;
  }

  const payload = parseDto(loginDto, await readObjectBody(request));
  const user = await prisma.user.findFirst({
    where: { username: { equals: payload.username, mode: 'insensitive' } },
  });

  if (!user || user.role !== payload.role || !await bcrypt.compare(payload.key, user.passwordHash)) {
    respond(response, 401, { message: 'Username, key, atau role salah' });
    return;
  }

  const { id, role, gambar, createdAt } = user;
  const accessToken = createAccessToken(user);
  respond(response, 200, {
    id,
    username: user.username,
    role,
    gambar,
    created_at: createdAt.toISOString(),
    accessToken,
    tokenType: 'Bearer',
    expiresIn: 3600,
  });
}
