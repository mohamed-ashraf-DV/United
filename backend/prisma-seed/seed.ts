/* Seed: roles, permissions, dev admin, and SAMPLE content derived from the company deck. All editable in /admin. */
import crypto from 'crypto';
import { prisma } from '../src/config/db';
import { ROLE_PERMISSIONS, ALL_PERMISSIONS, ROLE_NAMES } from '../src/config/permissions';
import { hashPassword } from '../src/services/auth';
import { content } from './content';

async function main() {
  for (const key of ALL_PERMISSIONS) await prisma.permission.upsert({ where: { key }, create: { key }, update: {} });
  for (const name of ROLE_NAMES) {
    const role = await prisma.role.upsert({ where: { name }, create: { name }, update: {} });
    const perms = await prisma.permission.findMany({ where: { key: { in: ROLE_PERMISSIONS[name] } } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({ data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })) });
  }

  // Dev-only admin. Never reuse this in production: create a real SUPER_ADMIN and delete this user.
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@example.test').toLowerCase();
  if (!(await prisma.user.findUnique({ where: { email } }))) {
    const password = process.env.SEED_ADMIN_PASSWORD ?? `Dev-${crypto.randomBytes(6).toString('hex')}-Aa1`;
    const role = await prisma.role.findUniqueOrThrow({ where: { name: 'SUPER_ADMIN' } });
    await prisma.user.create({ data: { email, name: 'Dev Admin', passwordHash: await hashPassword(password), roleId: role.id } });
    // eslint-disable-next-line no-console
    console.log(`\nDEV ADMIN CREATED\n  email:    ${email}\n  password: ${password}\n  (shown once, development only)\n`);
  }

  await content(prisma);
  // eslint-disable-next-line no-console
  console.log('Seed complete.');
}
main().finally(() => prisma.$disconnect());
