import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';
import { readObjectBody, respond } from './http.js';

export const userRoute = /^\/api\/users(?:\/(\d+))?$/;

const ROLES = ['Admin', 'Driver', 'Mekanik'];
const USER_REFERENCE_COUNTS = {
  vehicles: true,
  fuelReceipts: true,
  towing: true,
  driverReports: true,
  mechanicReports: true,
  bills: true,
};

function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    gambar: user.gambar,
    created_at: user.createdAt.toISOString(),
  };
}

async function findDuplicateKey(key, currentId = null) {
  const users = await prisma.user.findMany({
    where: currentId === null ? {} : { id: { not: currentId } },
    select: { passwordHash: true },
  });
  for (const user of users) {
    if (await bcrypt.compare(key, user.passwordHash)) return true;
  }
  return false;
}

async function validateUser(payload, currentId = null) {
  const username = typeof payload.username === 'string' ? payload.username.trim() : '';
  const role = payload.role;
  const key = typeof payload.key === 'string' ? payload.key.trim().toUpperCase() : '';

  if (!/^[a-z0-9_]{3,32}$/i.test(username)) {
    return { error: 'Username harus 3–32 karakter dan hanya berisi huruf, angka, atau underscore' };
  }
  if (!ROLES.includes(role)) {
    return { error: 'Role harus Admin, Driver, atau Mekanik' };
  }
  if ((currentId === null || key) && !/^[A-Z0-9]{8}$/.test(key)) {
    return { error: 'Key harus terdiri dari 8 karakter alfanumerik' };
  }

  const duplicateUsername = await prisma.user.findFirst({
    where: {
      username: { equals: username, mode: 'insensitive' },
      ...(currentId === null ? {} : { id: { not: currentId } }),
    },
    select: { id: true },
  });
  if (duplicateUsername) return { error: 'Username sudah digunakan' };
  if (key && await findDuplicateKey(key, currentId)) {
    return { error: 'Key sudah digunakan' };
  }

  return { values: { username, role, key } };
}

async function hasReferences(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { _count: { select: USER_REFERENCE_COUNTS } },
  });
  return Object.values(user?._count || {}).some((count) => count > 0);
}

export async function handleUserRequest(request, response, url, _database, match) {
  const [, id] = match;

  if (request.method === 'GET' && !id) {
    const query = (url.searchParams.get('search') || '').trim();
    const role = url.searchParams.get('role');
    if (role && role !== 'all' && !ROLES.includes(role)) {
      respond(response, 400, { message: 'Role tidak valid' });
      return;
    }

    const users = await prisma.user.findMany({
      where: {
        ...(query ? { username: { contains: query, mode: 'insensitive' } } : {}),
        ...(!role || role === 'all' ? {} : { role }),
      },
      orderBy: { id: 'asc' },
    });
    respond(response, 200, users.map(serializeUser));
    return;
  }

  if (request.method === 'POST' && !id) {
    const payload = await readObjectBody(request);
    const result = await validateUser(payload);
    if (result.error) {
      respond(response, 400, { message: result.error });
      return;
    }

    const user = await prisma.user.create({
      data: {
        username: result.values.username,
        role: result.values.role,
        passwordHash: await bcrypt.hash(result.values.key, 12),
      },
    });
    respond(response, 201, serializeUser(user));
    return;
  }

  if (!id) {
    respond(response, 405, { message: 'Method tidak diizinkan' });
    return;
  }

  const userId = Number(id);
  const currentUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!currentUser) {
    respond(response, 404, { message: 'User tidak ditemukan' });
    return;
  }

  if (request.method === 'PUT') {
    const payload = await readObjectBody(request);
    const result = await validateUser(payload, currentUser.id);
    if (result.error) {
      respond(response, 400, { message: result.error });
      return;
    }

    if (currentUser.role !== result.values.role && await hasReferences(currentUser.id)) {
      respond(response, 409, { message: 'Role tidak dapat diubah karena user masih terhubung dengan data operasional' });
      return;
    }

    const updatedUser = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        username: result.values.username,
        role: result.values.role,
        ...(result.values.key ? { passwordHash: await bcrypt.hash(result.values.key, 12) } : {}),
      },
    });
    respond(response, 200, serializeUser(updatedUser));
    return;
  }

  if (request.method === 'DELETE') {
    if (currentUser.role === 'Admin' && await prisma.user.count({ where: { role: 'Admin' } }) === 1) {
      respond(response, 409, { message: 'Admin terakhir tidak dapat dihapus' });
      return;
    }
    if (await hasReferences(currentUser.id)) {
      respond(response, 409, { message: 'User tidak dapat dihapus karena masih terhubung dengan data operasional' });
      return;
    }

    await prisma.user.delete({ where: { id: currentUser.id } });
    respond(response, 200, { message: 'User berhasil dihapus' });
    return;
  }

  respond(response, 405, { message: 'Method tidak diizinkan' });
}
