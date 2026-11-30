import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, seedBase, loginAs, post, patch, del } from './helpers';

beforeAll(seedBase);

describe('authorization (RBAC)', () => {
  it('blocks anonymous access to admin endpoints', async () => {
    for (const url of ['/api/v1/products', '/api/v1/leads', '/api/v1/users', '/api/v1/media', '/api/v1/settings', '/api/v1/audit-logs', '/api/v1/dashboard/summary'])
      expect((await request(app).get(url)).status, url).toBe(401);
  });
  it('VIEWER can read but not write or see users/audit', async () => {
    const s = await loginAs('VIEWER');
    expect((await s.agent.get('/api/v1/products')).status).toBe(200);
    expect((await post(s, '/api/v1/products', { slug: 'x', name: 'X' })).status).toBe(403);
    expect((await s.agent.get('/api/v1/users')).status).toBe(403);
    expect((await s.agent.get('/api/v1/audit-logs')).status).toBe(403);
  });
  it('EDITOR edits content but cannot manage users or change lead status', async () => {
    const s = await loginAs('EDITOR');
    const c = await post(s, '/api/v1/features', { title: 'Editor feature' });
    expect(c.status).toBe(201);
    expect((await s.agent.get('/api/v1/users')).status).toBe(403);
    expect((await patch(s, '/api/v1/leads/1', { status: 'CONTACTED' })).status).toBe(403);
    expect((await del(s, `/api/v1/features/${c.body.data.id}`)).status).toBe(200);
  });
  it('ADMIN manages users but cannot create SUPER_ADMIN or touch one', async () => {
    const s = await loginAs('ADMIN');
    expect((await s.agent.get('/api/v1/users')).status).toBe(200);
    const bad = await post(s, '/api/v1/users', { email: 'new-sa@test.dev', name: 'SA', password: 'Str0ng-Passw0rd', role: 'SUPER_ADMIN' });
    expect(bad.status).toBe(403);
    const ok = await post(s, '/api/v1/users', { email: 'new-ed@test.dev', name: 'Ed', password: 'Str0ng-Passw0rd', role: 'EDITOR' });
    expect(ok.status).toBe(201);
    expect(JSON.stringify(ok.body)).not.toMatch(/passwordHash/);
    const sa = (await s.agent.get('/api/v1/users?q=super_admin@')).body.data[0];
    expect((await patch(s, `/api/v1/users/${sa.id}`, { name: 'hacked' })).status).toBe(403);
  });
  it('users cannot change their own role or delete themselves', async () => {
    const s = await loginAs('SUPER_ADMIN');
    const me = (await s.agent.get('/api/v1/users?q=super_admin@')).body.data[0];
    expect((await patch(s, `/api/v1/users/${me.id}`, { role: 'VIEWER' })).status).toBe(403);
    expect((await del(s, `/api/v1/users/${me.id}`)).status).toBe(403);
  });
  it('weak passwords are rejected', async () => {
    const s = await loginAs('SUPER_ADMIN');
    const r = await post(s, '/api/v1/users', { email: 'weak@test.dev', name: 'W', password: 'short', role: 'VIEWER' });
    expect(r.status).toBe(400); expect(r.body.code).toBe('VALIDATION_ERROR');
  });
  it('requires a CSRF token on state-changing cookie requests', async () => {
    const s = await loginAs('ADMIN');
    const r = await s.agent.post('/api/v1/features').send({ title: 'no csrf' });
    expect(r.status).toBe(403); expect(r.body.code).toBe('CSRF_INVALID');
    const r2 = await s.agent.post('/api/v1/features').set('X-CSRF-Token', 'wrong').send({ title: 'bad csrf' });
    expect(r2.status).toBe(403);
  });
});
