import { Router } from 'express';
import { prisma } from '../config/db';
import { authenticate, can, csrfProtect } from '../middleware/auth';
import { wrap } from '../utils/async';
import { notFound, forbidden, conflict } from '../utils/errors';
import { id as idSchema, listQuery } from '../validators/common';
import { leadUpdate, userCreate, userUpdate, settingUpsert } from '../validators/schemas';
import { audit } from '../services/audit';
import { hashPassword } from '../services/auth';
import { ROLE_RANK } from '../config/permissions';

export const admin = Router();
admin.use(authenticate);

// ---------- Leads ----------
const leadInclude = { submission: true, assignee: { select: { id: true, name: true } } };
admin.get('/leads', can('leads', 'read'), wrap(async (req, res) => {
  const q = listQuery.parse(req.query);
  const where: any = {};
  if (q.status && ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'].includes(q.status)) where.status = q.status;
  if (q.q) where.submission = { OR: [{ name: { contains: q.q } }, { company: { contains: q.q } }, { email: { contains: q.q } }] };
  const [total, rows] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({ where, include: leadInclude, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.limit, take: q.limit }),
  ]);
  res.json({ success: true, data: rows, meta: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) } });
}));
admin.get('/leads/:id', can('leads', 'read'), wrap(async (req, res) => {
  const l = await prisma.lead.findUnique({ where: { id: idSchema.parse(req.params.id) }, include: leadInclude });
  if (!l) throw notFound();
  res.json({ success: true, data: l });
}));
admin.patch('/leads/:id', csrfProtect, can('leads', 'write'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const body = leadUpdate.parse(req.body);
  const l = await prisma.lead.update({ where: { id }, data: body, include: leadInclude });
  await audit(req, 'update', 'lead', id, body);
  res.json({ success: true, data: l });
}));
admin.delete('/leads/:id', csrfProtect, can('leads', 'delete'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const l = await prisma.lead.findUnique({ where: { id } });
  if (!l) throw notFound();
  await prisma.lead.delete({ where: { id } });
  if (l.submissionId) await prisma.contactSubmission.delete({ where: { id: l.submissionId } }).catch(() => undefined);
  await audit(req, 'delete', 'lead', id);
  res.json({ success: true, data: null });
}));
admin.get('/submissions', can('leads', 'read'), wrap(async (req, res) => {
  const q = listQuery.parse(req.query);
  const [total, rows] = await Promise.all([
    prisma.contactSubmission.count(),
    prisma.contactSubmission.findMany({ orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.limit, take: q.limit }),
  ]);
  res.json({ success: true, data: rows, meta: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) } });
}));

// ---------- Users ----------
const userSelect = { id: true, email: true, name: true, isActive: true, lastLoginAt: true, createdAt: true, role: { select: { name: true } } };
const flat = (u: any) => ({ ...u, role: u.role.name });
const outranks = (actor: string, target: string) => ROLE_RANK[actor] > ROLE_RANK[target] || actor === 'SUPER_ADMIN';

admin.get('/users', can('users', 'read'), wrap(async (req, res) => {
  const q = listQuery.parse(req.query);
  const where = q.q ? { OR: [{ name: { contains: q.q } }, { email: { contains: q.q } }] } : {};
  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, select: userSelect, orderBy: { id: 'asc' }, skip: (q.page - 1) * q.limit, take: q.limit }),
  ]);
  res.json({ success: true, data: rows.map(flat), meta: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) } });
}));
admin.get('/users/:id', can('users', 'read'), wrap(async (req, res) => {
  const u = await prisma.user.findUnique({ where: { id: idSchema.parse(req.params.id) }, select: userSelect });
  if (!u) throw notFound();
  res.json({ success: true, data: flat(u) });
}));
admin.post('/users', csrfProtect, can('users', 'write'), wrap(async (req, res) => {
  const b = userCreate.parse(req.body);
  if (!outranks(req.user!.role, b.role) && !(req.user!.role === 'SUPER_ADMIN')) throw forbidden('You cannot assign a role equal to or above your own');
  const role = await prisma.role.findUnique({ where: { name: b.role } });
  if (!role) throw notFound('Role not found');
  if (await prisma.user.findUnique({ where: { email: b.email } })) throw conflict('Email already in use', 'DUPLICATE');
  const u = await prisma.user.create({ data: { email: b.email, name: b.name, passwordHash: await hashPassword(b.password), roleId: role.id, isActive: b.isActive ?? true }, select: userSelect });
  await audit(req, 'create', 'user', u.id, { role: b.role });
  res.status(201).json({ success: true, data: flat(u) });
}));
admin.patch('/users/:id', csrfProtect, can('users', 'write'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const b = userUpdate.parse(req.body);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) throw notFound();
  const actor = req.user!;
  if (id !== actor.id && !outranks(actor.role, target.role.name)) throw forbidden();
  if (b.role && actor.role !== 'SUPER_ADMIN' && !outranks(actor.role, b.role)) throw forbidden('You cannot assign a role equal to or above your own');
  if (id === actor.id && (b.role || b.isActive === false)) throw forbidden('You cannot change your own role or deactivate yourself');
  const data: any = { name: b.name, isActive: b.isActive };
  if (b.password) data.passwordHash = await hashPassword(b.password);
  if (b.role) { const r = await prisma.role.findUnique({ where: { name: b.role } }); if (!r) throw notFound('Role not found'); data.roleId = r.id; }
  const u = await prisma.user.update({ where: { id }, data, select: userSelect });
  if (b.password || b.isActive === false || b.role) await prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
  await audit(req, 'update', 'user', id, { changed: Object.keys(b).map((k) => (k === 'password' ? 'password' : k)) });
  res.json({ success: true, data: flat(u) });
}));
admin.delete('/users/:id', csrfProtect, can('users', 'delete'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  if (id === req.user!.id) throw forbidden('You cannot delete yourself');
  const t = await prisma.user.findUnique({ where: { id } });
  if (!t) throw notFound();
  await prisma.user.delete({ where: { id } });
  await audit(req, 'delete', 'user', id);
  res.json({ success: true, data: null });
}));

// ---------- Settings ----------
admin.get('/settings', can('settings', 'read'), wrap(async (_req, res) => {
  res.json({ success: true, data: await prisma.setting.findMany({ orderBy: { key: 'asc' } }) });
}));
admin.get('/settings/:key', can('settings', 'read'), wrap(async (req, res) => {
  const s = await prisma.setting.findUnique({ where: { key: String(req.params.key) } });
  if (!s) throw notFound();
  res.json({ success: true, data: s });
}));
admin.put('/settings/:key', csrfProtect, can('settings', 'write'), wrap(async (req, res) => {
  const key = String(req.params.key);
  if (!/^[a-z0-9_.-]{1,100}$/i.test(key)) throw notFound();
  const b = settingUpsert.parse(req.body);
  const value = (b.value ?? null) as any;
  const s = await prisma.setting.upsert({ where: { key }, create: { key, value, group: b.group ?? 'general' }, update: { value, ...(b.group ? { group: b.group } : {}) } });
  await audit(req, 'upsert', 'setting', key);
  res.json({ success: true, data: s });
}));
admin.delete('/settings/:key', csrfProtect, can('settings', 'write'), wrap(async (req, res) => {
  await prisma.setting.delete({ where: { key: String(req.params.key) } });
  await audit(req, 'delete', 'setting', String(req.params.key));
  res.json({ success: true, data: null });
}));

// ---------- Audit + dashboard ----------
admin.get('/audit-logs', can('audit', 'read'), wrap(async (req, res) => {
  const q = listQuery.parse(req.query);
  const [total, rows] = await Promise.all([
    prisma.auditLog.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.limit, take: q.limit, include: { user: { select: { id: true, name: true } } } }),
  ]);
  res.json({ success: true, data: rows, meta: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) } });
}));

admin.get('/dashboard/summary', can('dashboard', 'read'), wrap(async (_req, res) => {
  const since = new Date(Date.now() - 30 * 86400000);
  const [leads, submissions, products, industries, pages, published, byStatus, recentLeads, activity, recent30] = await Promise.all([
    prisma.lead.count(), prisma.contactSubmission.count(), prisma.product.count(), prisma.industry.count(), prisma.page.count(),
    prisma.page.count({ where: { status: 'PUBLISHED' } }),
    prisma.lead.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.lead.findMany({ take: 6, orderBy: { createdAt: 'desc' }, include: { submission: true } }),
    prisma.auditLog.findMany({ take: 8, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } }),
    prisma.lead.count({ where: { createdAt: { gte: since } } }),
  ]);
  const counts = Object.fromEntries(['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'].map((s) => [s, byStatus.find((b) => b.status === s)?._count._all ?? 0]));
  const won = counts.QUALIFIED + counts.CLOSED;
  res.json({ success: true, data: {
    totals: { leads, contactRequests: submissions, products, industries, pages, publishedPages: published },
    conversion: { byStatus: counts, qualifiedRate: leads ? Math.round((won / leads) * 100) : 0, leadsLast30Days: recent30 },
    recentLeads, recentActivity: activity,
    traffic: { connected: false, note: 'No analytics integration configured. Connect one to show visits here.' },
  } });
}));
