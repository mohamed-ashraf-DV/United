import { execSync } from 'child_process';
export default function setup() {
  const url = process.env.TEST_DATABASE_URL ?? 'mysql://united:devpass@127.0.0.1:3307/united_test';
  execSync('npx prisma migrate reset --force --skip-seed --skip-generate --schema ../database/prisma/schema.prisma', { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' });
}
