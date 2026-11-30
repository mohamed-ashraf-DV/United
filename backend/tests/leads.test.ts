import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, seedBase, loginAs, patch } from './helpers';
import { prisma } from '../src/config/db';

beforeAll(seedBase);
const valid = { name: 'Sara Ali', company: 'Acme', email: 'sara@acme.test', phone: '+20 100 000 0000', industry: 'logistics', product: 'fleet-iot', message: 'Need a demo', kind: 'demo' };

describe('request demo / leads', () => {
  it('stores a submission and lead in MySQL, visible to admin with status NEW', async () => {
    const r = await request(app).post('/api/v1/public/leads').send(valid);
    expect(r.status).toBe(201);
    const s = await loginAs('ADMIN');
    const list = await s.agent.get('/api/v1/leads?q=acme');
    expect(list.body.data[0].status).toBe('NEW');
    expect(list.body.data[0].submission.email).toBe('sara@acme.test');
  });
  it('lets admin change status through the full flow', async () => {
    const s = await loginAs('ADMIN');
    const lead = (await s.agent.get('/api/v1/leads?q=acme')).body.data[0];
    for (const st of ['CONTACTED', 'QUALIFIED', 'CLOSED']) expect((await patch(s, `/api/v1/leads/${lead.id}`, { status: st })).body.data.status).toBe(st);
    expect((await patch(s, `/api/v1/leads/${lead.id}`, { status: 'WON' })).status).toBe(400);
  });
  it('validates input', async () => {
    expect((await request(app).post('/api/v1/public/leads').send({ ...valid, email: 'nope' })).body.code).toBe('VALIDATION_ERROR');
    expect((await request(app).post('/api/v1/public/leads').send({ ...valid, name: '' })).status).toBe(400);
    expect((await request(app).post('/api/v1/public/leads').send({ ...valid, phone: 'abc<script>' })).status).toBe(400);
    expect((await request(app).post('/api/v1/public/leads').send({ ...valid, role: 'admin' })).status).toBe(400);
  });
  it('strips HTML from stored text', async () => {
    await request(app).post('/api/v1/public/leads').send({ ...valid, email: 'x@y.test', name: 'Bob <script>alert(1)</script>', message: '<img src=x onerror=1>hello' });
    const row = await prisma.contactSubmission.findFirst({ where: { email: 'x@y.test' } });
    expect(row?.name).not.toMatch(/script/); expect(row?.message).toBe('hello');
  });
  it('ignores honeypot submissions without storing them', async () => {
    const r = await request(app).post('/api/v1/public/leads').send({ ...valid, email: 'bot@spam.test', website: 'http://spam' });
    expect(r.status).toBe(201);
    expect(await prisma.contactSubmission.count({ where: { email: 'bot@spam.test' } })).toBe(0);
  });
  it('dashboard summary reflects leads', async () => {
    const s = await loginAs('VIEWER');
    const r = await s.agent.get('/api/v1/dashboard/summary');
    expect(r.status).toBe(200);
    expect(r.body.data.totals.leads).toBeGreaterThan(0);
    expect(r.body.data.traffic.connected).toBe(false);
  });
});
