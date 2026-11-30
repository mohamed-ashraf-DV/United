import argon2 from 'argon2';
import crypto from 'crypto';
import { prisma } from '../config/db';
import { ROLE_PERMISSIONS } from '../config/permissions';
import { signAccess, newRefreshToken, hashRefresh, REFRESH_TTL_S } from '../utils/tokens';
import { unauthorized, AppError } from '../utils/errors';

const MAX_FAILS = 5;
const LOCK_MIN = 15;
const DUMMY = argon2.hash('dummy-password-for-timing', { type: argon2.argon2id });

export const hashPassword = (p: string) => argon2.hash(p, { type: argon2.argon2id });

async function permsFor(roleName: string, roleId: number) {
  const rows = await prisma.rolePermission.findMany({ where: { roleId }, include: { permission: true } });
  const fromDb = rows.map((r) => r.permission.key);
  return fromDb.length ? fromDb : ROLE_PERMISSIONS[roleName] ?? [];
}

async function issue(user: { id: number; role: { name: string; id: number } }, ctx: { ip?: string; ua?: string }, familyId?: string) {
  const perms = await permsFor(user.role.name, user.role.id);
  const access = signAccess({ sub: user.id, role: user.role.name, perms });
  const refresh = newRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId: user.id, tokenHash: hashRefresh(refresh), familyId: familyId ?? crypto.randomUUID(),
      expiresAt: new Date(Date.now() + REFRESH_TTL_S * 1000), ip: ctx.ip?.slice(0, 64), userAgent: ctx.ua?.slice(0, 255),
    },
  });
  return { access, refresh };
}

export async function login(email: string, password: string, ctx: { ip?: string; ua?: string }) {
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user) { await argon2.verify(await DUMMY, password).catch(() => false); throw unauthorized('Invalid email or password', 'INVALID_CREDENTIALS'); }
  if (user.lockedUntil && user.lockedUntil > new Date()) throw new AppError(429, 'ACCOUNT_LOCKED', 'Too many failed attempts. Try again later.');
  const ok = user.isActive && (await argon2.verify(user.passwordHash, password).catch(() => false));
  if (!ok) {
    const fails = user.failedLogins + 1;
    await prisma.user.update({ where: { id: user.id }, data: { failedLogins: fails >= MAX_FAILS ? 0 : fails, lockedUntil: fails >= MAX_FAILS ? new Date(Date.now() + LOCK_MIN * 60000) : null } });
    throw unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  }
  await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
  const tokens = await issue(user, ctx);
  return { user, ...tokens };
}

export async function refresh(token: string, ctx: { ip?: string; ua?: string }) {
  const row = await prisma.refreshToken.findUnique({ where: { tokenHash: hashRefresh(token) }, include: { user: { include: { role: true } } } });
  if (!row) throw unauthorized('Invalid session', 'INVALID_REFRESH');
  if (row.revokedAt) {
    // reuse of a rotated token: revoke the whole family
    await prisma.refreshToken.updateMany({ where: { familyId: row.familyId, revokedAt: null }, data: { revokedAt: new Date() } });
    throw unauthorized('Invalid session', 'INVALID_REFRESH');
  }
  if (row.expiresAt < new Date() || !row.user.isActive) throw unauthorized('Session expired', 'INVALID_REFRESH');
  await prisma.refreshToken.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
  const tokens = await issue(row.user, ctx, row.familyId);
  return { user: row.user, ...tokens };
}

export async function logout(token?: string) {
  if (!token) return;
  await prisma.refreshToken.updateMany({ where: { tokenHash: hashRefresh(token), revokedAt: null }, data: { revokedAt: new Date() } });
}
