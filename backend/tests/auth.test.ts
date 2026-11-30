import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, seedBase, loginAs, PASSWORD } from './helpers';
import { prisma } from '../src/config/db';

beforeAll(seedBase);

describe('authentication', () => {
  it('logs in with httpOnly cookies and never returns the hash', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.dev', password: PASSWORD });
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|argon2/);
    const cookies = res.headers['set-cookie'] as unknown as string[];
    const at = cookies.find((c) => c.startsWith('uts_at='))!;
    const rt = cookies.find((c) => c.startsWith('uts_rt='))!;
    const csrf = cookies.find((c) => c.startsWith('uts_csrf='))!;
    expect(at).toMatch(/HttpOnly/); expect(rt).toMatch(/HttpOnly/); expect(rt).toMatch(/Path=\/api\/v1\/auth/);
    expect(csrf).not.toMatch(/HttpOnly/); expect(at).toMatch(/SameSite=Lax/);
  });
  it('rejects wrong password and unknown user with the same message', async () => {
    const a = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.dev', password: 'nope-nope-nope' });
    const b = await request(app).post('/api/v1/auth/login').send({ email: 'ghost@test.dev', password: 'nope-nope-nope' });
    expect(a.status).toBe(401); expect(b.status).toBe(401);
    expect(a.body.message).toBe(b.body.message);
    expect(a.body.code).toBe('INVALID_CREDENTIALS');
  });
  it('locks an account after repeated failures', async () => {
    await prisma.user.upsert({ where: { email: 'lock@test.dev' }, update: { failedLogins: 0, lockedUntil: null }, create: { email: 'lock@test.dev', name: 'L', passwordHash: 'x', roleId: (await prisma.role.findUniqueOrThrow({ where: { name: 'VIEWER' } })).id } });
    for (let i = 0; i < 5; i++) await request(app).post('/api/v1/auth/login').send({ email: 'lock@test.dev', password: 'bad-password-1' });
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'lock@test.dev', password: 'bad-password-1' });
    expect(res.status).toBe(429);
    expect(res.body.code).toBe('ACCOUNT_LOCKED');
  });
  it('protects /auth/me and works with a session', async () => {
    expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
    const s = await loginAs('EDITOR');
    const me = await s.agent.get('/api/v1/auth/me');
    expect(me.body.data.user.role).toBe('EDITOR');
    expect(me.body.data.permissions).toContain('products:write');
  });
  it('rotates refresh tokens and revokes the family on reuse', async () => {
    const agent = request.agent(app);
    const login = await agent.post('/api/v1/auth/login').send({ email: 'viewer@test.dev', password: PASSWORD });
    const oldRt = (login.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('uts_rt='))!.split(';')[0];
    expect((await agent.post('/api/v1/auth/refresh')).status).toBe(200);
    const replay = await request(app).post('/api/v1/auth/refresh').set('Cookie', oldRt);
    expect(replay.status).toBe(401);
    expect((await agent.post('/api/v1/auth/refresh')).status).toBe(401); // family revoked
  });
  it('logout revokes the refresh token', async () => {
    const agent = request.agent(app);
    const login = await agent.post('/api/v1/auth/login').send({ email: 'viewer@test.dev', password: PASSWORD });
    const rt = (login.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('uts_rt='))!.split(';')[0];
    await agent.post('/api/v1/auth/logout');
    expect((await request(app).post('/api/v1/auth/refresh').set('Cookie', rt)).status).toBe(401);
  });
  it('rejects tampered or alg=none tokens', async () => {
    const none = Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url') + '.' + Buffer.from('{"sub":1,"role":"SUPER_ADMIN","perms":["users:write"]}').toString('base64url') + '.';
    const res = await request(app).get('/api/v1/users').set('Cookie', `uts_at=${none}`);
    expect(res.status).toBe(401);
  });
});
