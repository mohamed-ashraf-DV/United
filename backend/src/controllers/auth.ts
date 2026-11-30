import type { Request, Response, CookieOptions } from 'express';
import { isProd } from '../config/env';
import { loginBody } from '../validators/schemas';
import * as auth from '../services/auth';
import { AT_COOKIE, RT_COOKIE, CSRF_COOKIE } from '../middleware/auth';
import { ACCESS_TTL_S, REFRESH_TTL_S, newCsrf } from '../utils/tokens';
import { audit } from '../services/audit';
import { prisma } from '../config/db';
import { unauthorized } from '../utils/errors';

const base: CookieOptions = { secure: isProd, sameSite: 'lax', path: '/' };

function setCookies(res: Response, access: string, refresh: string) {
  res.cookie(AT_COOKIE, access, { ...base, httpOnly: true, maxAge: ACCESS_TTL_S * 1000 });
  res.cookie(RT_COOKIE, refresh, { ...base, httpOnly: true, path: '/api/v1/auth', maxAge: REFRESH_TTL_S * 1000 });
  res.cookie(CSRF_COOKIE, newCsrf(), { ...base, httpOnly: false, maxAge: REFRESH_TTL_S * 1000 });
}
const publicUser = (u: { id: number; email: string; name: string; role: { name: string } }) => ({ id: u.id, email: u.email, name: u.name, role: u.role.name });

export async function login(req: Request, res: Response) {
  const { email, password } = loginBody.parse(req.body);
  const r = await auth.login(email, password, { ip: req.ip, ua: req.get('user-agent') });
  setCookies(res, r.access, r.refresh);
  await audit(req, 'login', 'user', r.user.id, undefined, r.user.id);
  res.json({ success: true, data: { user: publicUser(r.user) } });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.[RT_COOKIE];
  if (!token) throw unauthorized('Invalid session', 'INVALID_REFRESH');
  const r = await auth.refresh(token, { ip: req.ip, ua: req.get('user-agent') });
  setCookies(res, r.access, r.refresh);
  res.json({ success: true, data: { user: publicUser(r.user) } });
}

export async function logout(req: Request, res: Response) {
  await auth.logout(req.cookies?.[RT_COOKIE]);
  res.clearCookie(AT_COOKIE, base).clearCookie(RT_COOKIE, { ...base, path: '/api/v1/auth' }).clearCookie(CSRF_COOKIE, base);
  res.json({ success: true, data: null });
}

export async function me(req: Request, res: Response) {
  const u = await prisma.user.findUnique({ where: { id: req.user!.id }, include: { role: true } });
  if (!u || !u.isActive) throw unauthorized();
  res.json({ success: true, data: { user: publicUser(u), permissions: req.user!.perms } });
}
