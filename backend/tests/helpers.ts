import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/db';
import { ROLE_PERMISSIONS, ALL_PERMISSIONS, ROLE_NAMES } from '../src/config/permissions';
import { hashPassword } from '../src/services/auth';

export const app = createApp();
export const PASSWORD = 'Test-Passw0rd!';

export async function seedBase() {
  for (const key of ALL_PERMISSIONS) await prisma.permission.upsert({ where: { key }, create: { key }, update: {} });
  for (const name of ROLE_NAMES) {
    const role = await prisma.role.upsert({ where: { name }, create: { name }, update: {} });
    const perms = await prisma.permission.findMany({ where: { key: { in: ROLE_PERMISSIONS[name] } } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({ data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })) });
    const email = `${name.toLowerCase()}@test.dev`;
    if (!(await prisma.user.findUnique({ where: { email } })))
      await prisma.user.create({ data: { email, name, passwordHash: await hashPassword(PASSWORD), roleId: role.id } });
  }
}

export interface Session { agent: ReturnType<typeof request.agent>; csrf: string }
export async function loginAs(role: string): Promise<Session> {
  const agent = request.agent(app);
  const res = await agent.post('/api/v1/auth/login').send({ email: `${role.toLowerCase()}@test.dev`, password: PASSWORD });
  if (res.status !== 200) throw new Error(`login failed ${res.status} ${JSON.stringify(res.body)}`);
  const csrf = (res.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('uts_csrf='))!.split(';')[0].split('=')[1];
  return { agent, csrf };
}
export const post = (s: Session, url: string, body?: object) => s.agent.post(url).set('X-CSRF-Token', s.csrf).send(body);
export const patch = (s: Session, url: string, body?: object) => s.agent.patch(url).set('X-CSRF-Token', s.csrf).send(body);
export const del = (s: Session, url: string) => s.agent.delete(url).set('X-CSRF-Token', s.csrf);
export const put = (s: Session, url: string, body?: object) => s.agent.put(url).set('X-CSRF-Token', s.csrf).send(body);
