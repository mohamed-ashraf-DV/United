import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env, isProd } from '../config/env';

export const helmetMw = helmet({
  contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], imgSrc: ["'self'", 'data:'] } },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
});

const origins = env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean);
export const corsMw = cors({
  origin: (origin, cb) => (!origin || origins.includes(origin) ? cb(null, true) : cb(null, false)),
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  maxAge: 600,
});

const msg = { success: false, message: 'Too many requests, please try again later', code: 'RATE_LIMITED' };
const mk = (windowMs: number, limit: number) =>
  rateLimit({ windowMs, limit: env.NODE_ENV === 'test' ? 10000 : limit, standardHeaders: true, legacyHeaders: false, message: msg });

export const globalLimiter = mk(15 * 60 * 1000, 600);
export const authLimiter = mk(15 * 60 * 1000, 20);
export const formLimiter = mk(60 * 60 * 1000, 8);
