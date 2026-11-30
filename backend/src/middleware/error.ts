import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false, message: 'Validation failed', code: 'VALIDATION_ERROR',
      errors: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (err instanceof AppError) {
    return res.status(err.status).json({ success: false, message: err.message, code: err.code });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return res.status(409).json({ success: false, message: 'A record with this value already exists', code: 'DUPLICATE' });
    if (err.code === 'P2025') return res.status(404).json({ success: false, message: 'Not found', code: 'NOT_FOUND' });
    if (err.code === 'P2003') return res.status(409).json({ success: false, message: 'This record is referenced by other data', code: 'IN_USE' });
  }
  if ((err as { code?: string })?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ success: false, message: 'File too large', code: 'PAYLOAD_TOO_LARGE' });
  const e = err as { type?: string; status?: number };
  if (e?.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON body', code: 'BAD_REQUEST' });
  if (e?.type === 'entity.too.large') return res.status(413).json({ success: false, message: 'Payload too large', code: 'PAYLOAD_TOO_LARGE' });
  logger.error({ err, url: req.originalUrl, method: req.method }, 'unhandled error');
  return res.status(500).json({ success: false, message: 'Something went wrong', code: 'INTERNAL_ERROR' });
}
