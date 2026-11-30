import type { Request, Response, NextFunction } from 'express';
import { verifyAccess, safeEqual } from '../utils/tokens';
import { unauthorized, forbidden } from '../utils/errors';
import type { Resource, Action } from '../config/permissions';

export interface AuthUser { id: number; role: string; perms: string[] }
declare module 'express-serve-static-core' {
  interface Request { user?: AuthUser }
}

export const AT_COOKIE = 'uts_at';
export const RT_COOKIE = 'uts_rt';
export const CSRF_COOKIE = 'uts_csrf';

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AT_COOKIE];
  if (!token) return next(unauthorized());
  try {
    const p = verifyAccess(token);
    req.user = { id: p.sub, role: p.role, perms: p.perms };
    next();
  } catch {
    next(unauthorized('Session expired', 'TOKEN_EXPIRED'));
  }
}

export const can = (resource: Resource, action: Action) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) return next(unauthorized());
  if (!req.user.perms.includes(`${resource}:${action}`)) return next(forbidden());
  next();
};

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
/** Double-submit CSRF for cookie-authenticated, state-changing requests. */
export function csrfProtect(req: Request, _res: Response, next: NextFunction) {
  if (SAFE.has(req.method)) return next();
  const cookie = req.cookies?.[CSRF_COOKIE];
  const header = req.get('x-csrf-token');
  if (!cookie || !header || !safeEqual(cookie, header)) {
    return next(forbidden('Invalid CSRF token', 'CSRF_INVALID'));
  }
  next();
}
