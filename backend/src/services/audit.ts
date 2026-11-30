import type { Request } from 'express';
import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export async function audit(req: Request | null, action: string, entityType: string, entityId?: string | number | null, diff?: unknown, userId?: number) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId ?? req?.user?.id ?? null,
        action, entityType,
        entityId: entityId != null ? String(entityId) : null,
        diff: diff === undefined ? undefined : (JSON.parse(JSON.stringify(diff)) as object),
        ip: req?.ip?.slice(0, 64) ?? null,
      },
    });
  } catch (err) {
    logger.error({ err }, 'audit log failed');
  }
}
