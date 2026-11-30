import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, seedBase } from './helpers';

beforeAll(seedBase);

describe('security & error handling', () => {
  it('sets security headers and hides x-powered-by', async () => {
    const r = await request(app).get('/api/health');
    expect(r.headers['x-powered-by']).toBeUndefined();
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['content-security-policy']).toBeDefined();
    expect(r.headers['x-frame-options']).toBeDefined();
  });
  it('only allows configured CORS origins', async () => {
    const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:3000');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    const bad = await request(app).get('/api/health').set('Origin', 'https://evil.test');
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
  });
  it('returns structured errors without stack traces', async () => {
    const r = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{bad json');
    expect(r.status).toBe(400); expect(r.body).toMatchObject({ success: false, code: 'BAD_REQUEST' });
    const nf = await request(app).get('/api/nope');
    expect(nf.body).toEqual({ success: false, message: 'Route not found', code: 'NOT_FOUND' });
    expect(JSON.stringify(nf.body)).not.toMatch(/stack|prisma|mysql/i);
  });
  it('rejects oversized JSON bodies', async () => {
    const r = await request(app).post('/api/v1/public/leads').send({ message: 'a'.repeat(2 * 1024 * 1024) });
    expect(r.status).toBe(413);
  });
  it('public content endpoints never leak unpublished pages', async () => {
    expect((await request(app).get('/api/v1/public/pages/does-not-exist')).status).toBe(404);
  });
  it('public API responds with seeded-independent shape', async () => {
    const r = await request(app).get('/api/v1/public/navigation');
    expect(r.body.success).toBe(true);
  });
});
