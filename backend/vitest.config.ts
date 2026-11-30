import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node', globalSetup: ['tests/global-setup.ts'], fileParallelism: false, testTimeout: 30000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'mysql://united:devpass@127.0.0.1:3307/united_test',
      JWT_SECRET: 'test-jwt-secret-0123456789abcdef0123456789',
      JWT_REFRESH_SECRET: 'test-refresh-secret-0123456789abcdef012345',
      UPLOAD_DIR: '/tmp/united-test-uploads', MAX_UPLOAD_MB: '8', CORS_ORIGIN: 'http://localhost:3000',
    },
  },
});
