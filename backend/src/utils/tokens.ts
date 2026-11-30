import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const ACCESS_TTL_S = 15 * 60;
export const REFRESH_TTL_S = 7 * 24 * 3600;

export interface AccessPayload { sub: number; role: string; perms: string[] }

export const signAccess = (p: AccessPayload) =>
  jwt.sign(p, env.JWT_SECRET, { expiresIn: ACCESS_TTL_S, algorithm: 'HS256', issuer: 'uts' });
export const verifyAccess = (t: string): AccessPayload =>
  jwt.verify(t, env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'uts' }) as unknown as AccessPayload;

export const newRefreshToken = () => crypto.randomBytes(48).toString('base64url');
export const hashRefresh = (t: string) => crypto.createHmac('sha256', env.JWT_REFRESH_SECRET).update(t).digest('hex');
export const newCsrf = () => crypto.randomBytes(24).toString('base64url');
export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
