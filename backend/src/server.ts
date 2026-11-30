import { createApp } from './app';
import { env } from './config/env';
import { logger } from './utils/logger';
import { prisma } from './config/db';

const server = createApp().listen(env.PORT, () => logger.info(`API listening on :${env.PORT}`));
const stop = () => server.close(async () => { await prisma.$disconnect(); process.exit(0); });
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
process.on('unhandledRejection', (err) => logger.error({ err }, 'unhandledRejection'));
