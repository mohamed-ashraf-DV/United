import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import { app, seedBase, loginAs, post, patch, del, put } from './helpers';

beforeAll(seedBase);

describe('products / industries CRUD', () => {
  it('creates, reads, updates, hides and deletes a product with features and SEO', async () => {
    const s = await loginAs('EDITOR');
    const f = (await post(s, '/api/v1/features', { title: 'F1' })).body.data;
    const c = await post(s, '/api/v1/products', { slug: 'prod-a', name: 'Prod A', featureIds: [f.id], seo: { title: 'SEO A', description: 'desc' }, order: 3 });
    expect(c.status).toBe(201);
    const id = c.body.data.id;
    expect(c.body.data.features[0].feature.title).toBe('F1');
    expect(c.body.data.seo.title).toBe('SEO A');

    let pub = await request(app).get('/api/v1/public/products/prod-a');
    expect(pub.status).toBe(200);
    expect(pub.body.data.seo.title).toBe('SEO A');

    const u = await patch(s, `/api/v1/products/${id}`, { name: 'Prod A2', visible: false, featureIds: [] });
    expect(u.status).toBe(200); expect(u.body.data.name).toBe('Prod A2'); expect(u.body.data.features).toHaveLength(0);
    expect((await request(app).get('/api/v1/public/products/prod-a')).status).toBe(404); // hidden

    expect((await del(s, `/api/v1/products/${id}`)).status).toBe(200);
    expect((await s.agent.get(`/api/v1/products/${id}`)).status).toBe(404);
  });
  it('validates input and rejects duplicates and unknown fields', async () => {
    const s = await loginAs('EDITOR');
    expect((await post(s, '/api/v1/products', { slug: 'Bad Slug!', name: 'x' })).body.code).toBe('VALIDATION_ERROR');
    expect((await post(s, '/api/v1/products', { slug: 'ok-slug', name: 'x', isAdmin: true })).status).toBe(400);
    await post(s, '/api/v1/products', { slug: 'dup-slug', name: 'D' });
    const dup = await post(s, '/api/v1/products', { slug: 'dup-slug', name: 'D2' });
    expect(dup.status).toBe(409); expect(dup.body.code).toBe('DUPLICATE');
  });
  it('sanitizes rich text (XSS)', async () => {
    const s = await loginAs('EDITOR');
    const r = await post(s, '/api/v1/pages', { slug: 'xss-page', title: 'X', status: 'PUBLISHED', content: '<p onclick="a()">hi</p><script>alert(1)</script><a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)>' });
    expect(r.status).toBe(201);
    expect(r.body.data.content).not.toMatch(/script|onclick|javascript:|onerror/i);
  });
  it('paginates admin lists and ignores unsafe sort fields', async () => {
    const s = await loginAs('VIEWER');
    const r = await s.agent.get('/api/v1/products?limit=2&page=1&sort=passwordHash:asc');
    expect(r.status).toBe(200); expect(r.body.meta.limit).toBe(2);
    expect((await s.agent.get('/api/v1/products?limit=9999')).status).toBe(400);
  });
  it('SQL-injection style input is treated as data', async () => {
    const s = await loginAs('VIEWER');
    const r = await s.agent.get("/api/v1/products?q=' OR 1=1; DROP TABLE Product;--");
    expect(r.status).toBe(200); expect(r.body.data).toHaveLength(0);
    expect((await s.agent.get('/api/v1/products')).status).toBe(200);
  });
  it('public settings only expose public groups', async () => {
    const s = await loginAs('ADMIN');
    await put(s, '/api/v1/settings/private_note', { value: 'secret', group: 'internal' });
    await put(s, '/api/v1/settings/site_test', { value: { a: 1 }, group: 'public' });
    const r = await request(app).get('/api/v1/public/settings');
    expect(r.body.data.site_test).toEqual({ a: 1 });
    expect(r.body.data.private_note).toBeUndefined();
  });
  it('navigation tree respects visibility and order', async () => {
    const s = await loginAs('EDITOR');
    const p = (await post(s, '/api/v1/navigation', { label: 'Parent', url: '/p', order: 1 })).body.data;
    await post(s, '/api/v1/navigation', { label: 'Child', url: '/p/c', parentId: p.id });
    await post(s, '/api/v1/navigation', { label: 'Hidden', url: '/h', visible: false });
    const r = await request(app).get('/api/v1/public/navigation');
    const parent = r.body.data.header.find((i: any) => i.label === 'Parent');
    expect(parent.children[0].label).toBe('Child');
    expect(r.body.data.header.find((i: any) => i.label === 'Hidden')).toBeUndefined();
  });
});

describe('audit log', () => {
  it('records mutations and is readable by admins only', async () => {
    const s = await loginAs('ADMIN');
    await post(s, '/api/v1/services', { title: 'Audited service' });
    const r = await s.agent.get('/api/v1/audit-logs');
    expect(r.body.data.some((l: any) => l.entityType === 'service' && l.action === 'create')).toBe(true);
    expect((await (await loginAs('EDITOR')).agent.get('/api/v1/audit-logs')).status).toBe(403);
  });
});

describe('media uploads', () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
  it('uploads a real image, reads dimensions, replaces and deletes it', async () => {
    const s = await loginAs('EDITOR');
    const up = await s.agent.post('/api/v1/media').set('X-CSRF-Token', s.csrf).field('altText', 'pixel').attach('file', png, { filename: 'p.png', contentType: 'image/png' });
    expect(up.status).toBe(201);
    expect(up.body.data.width).toBe(1); expect(up.body.data.url).toMatch(/^\/uploads\/[a-f0-9]{32}\.png$/);
    const file = await request(app).get(up.body.data.url);
    expect(file.status).toBe(200); expect(file.headers['x-content-type-options']).toBe('nosniff');
    const alt = await patch(s, `/api/v1/media/${up.body.data.id}`, { altText: 'new alt' });
    expect(alt.body.data.altText).toBe('new alt');
    const rep = await s.agent.put(`/api/v1/media/${up.body.data.id}/file`).set('X-CSRF-Token', s.csrf).attach('file', png, { filename: 'q.png', contentType: 'image/png' });
    expect(rep.status).toBe(200); expect(rep.body.data.url).not.toBe(up.body.data.url);
    expect((await del(s, `/api/v1/media/${up.body.data.id}`)).status).toBe(200);
    expect((await request(app).get(rep.body.data.url)).status).toBe(404);
  });
  it('rejects disallowed types, spoofed content and oversize files', async () => {
    const s = await loginAs('EDITOR');
    const attach = (buf: Buffer, name: string, type: string) => s.agent.post('/api/v1/media').set('X-CSRF-Token', s.csrf).attach('file', buf, { filename: name, contentType: type });
    expect((await attach(Buffer.from('<?php echo 1;'), 'x.php', 'application/x-php')).body.code).toBe('FILE_TYPE_NOT_ALLOWED');
    expect((await attach(Buffer.from('<svg onload=alert(1)></svg>'), 'x.svg', 'image/svg+xml')).status).toBe(400);
    expect((await attach(Buffer.from('not really a png'), 'fake.png', 'image/png')).body.code).toBe('FILE_TYPE_MISMATCH');
    const big = Buffer.concat([png, Buffer.alloc(9 * 1024 * 1024)]);
    expect((await attach(big, 'big.png', 'image/png')).status).toBe(413);
  });
  it('VIEWER cannot upload', async () => {
    const s = await loginAs('VIEWER');
    const r = await s.agent.post('/api/v1/media').set('X-CSRF-Token', s.csrf).attach('file', png, { filename: 'p.png', contentType: 'image/png' });
    expect(r.status).toBe(403);
  });
  it('does not serve path traversal', async () => {
    const r = await request(app).get('/uploads/..%2f..%2fpackage.json');
    expect([400, 403, 404]).toContain(r.status);
    void fs;
  });
});
