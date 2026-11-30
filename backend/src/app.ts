import express from 'express';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './utils/logger';
import { helmetMw, corsMw, globalLimiter, authLimiter } from './middleware/security';
import { errorHandler, notFoundHandler } from './middleware/error';
import { authenticate } from './middleware/auth';
import * as authCtl from './controllers/auth';
import { wrap } from './utils/async';
import { resources } from './routes/resources';
import { media, uploadDir } from './routes/media';
import { admin } from './routes/admin';
import { publicRoutes } from './routes/public';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.NODE_ENV === 'production' ? 1 : false);
  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== 'test' }));
  app.use(helmetMw);
  app.use(corsMw);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(globalLimiter);

  app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.use('/uploads', express.static(uploadDir, {
    index: false, dotfiles: 'deny', maxAge: '7d', immutable: true,
    setHeaders: (res) => { res.set('X-Content-Type-Options', 'nosniff'); res.set('Content-Security-Policy', "default-src 'none'; sandbox"); },
  }));

  const v1 = express.Router();
  v1.post('/auth/login', authLimiter, wrap(authCtl.login));
  v1.post('/auth/refresh', authLimiter, wrap(authCtl.refresh));
  v1.post('/auth/logout', wrap(authCtl.logout));
  v1.get('/auth/me', authenticate, wrap(authCtl.me));
  v1.use('/public', publicRoutes);
  v1.use('/media', media);
  v1.use('/', admin);
  v1.use('/', resources);
  app.use('/api/v1', v1);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
