import { Router } from 'express';
import { prisma } from '../config/db';
import { wrap } from '../utils/async';
import { notFound } from '../utils/errors';
import { leadPublic } from '../validators/schemas';
import { formLimiter } from '../middleware/security';
import { stripTags } from '../utils/sanitize';
import { notifyNewLead } from '../services/email';
import { withUrl } from './media';

export const publicRoutes = Router();
publicRoutes.use((req, res, next) => {
  if (req.method === 'GET') res.set('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
  next();
});

const PUBLIC_GROUPS = ['public', 'site', 'home'];
const mediaOut = (m: any) => (m ? { id: m.id, url: `/uploads/${m.storedName}`, alt: m.altText, width: m.width, height: m.height } : null);
const shape = (x: any) => ({ ...x, image: mediaOut(x.image), features: x.features?.map((f: any) => f.feature).filter((f: any) => f.visible) });

async function seoFor(ownerType: string, ownerId: number) {
  const s = await prisma.seoMetadata.findUnique({ where: { ownerType_ownerId: { ownerType, ownerId } }, include: { ogImage: true } });
  return s ? { title: s.title, description: s.description, canonicalUrl: s.canonicalUrl, noindex: s.noindex, ogImage: mediaOut(s.ogImage) } : null;
}
const featInc = { features: { include: { feature: true }, orderBy: { order: 'asc' as const } } };

publicRoutes.get('/settings', wrap(async (_req, res) => {
  const rows = await prisma.setting.findMany({ where: { group: { in: PUBLIC_GROUPS } } });
  res.json({ success: true, data: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
}));

publicRoutes.get('/navigation', wrap(async (_req, res) => {
  const items = await prisma.navigationItem.findMany({ where: { visible: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] });
  const build = (loc: string) => {
    const l = items.filter((i) => i.location === loc);
    return l.filter((i) => !i.parentId).map((i) => ({ id: i.id, label: i.label, url: i.url, children: l.filter((c) => c.parentId === i.id).map((c) => ({ id: c.id, label: c.label, url: c.url })) }));
  };
  res.json({ success: true, data: { header: build('HEADER'), footer: build('FOOTER') } });
}));

publicRoutes.get('/products', wrap(async (_req, res) => {
  const rows = await prisma.product.findMany({ where: { visible: true }, orderBy: { order: 'asc' }, include: { image: true, ...featInc } });
  res.json({ success: true, data: rows.map(shape) });
}));
publicRoutes.get('/products/:slug', wrap(async (req, res) => {
  const p = await prisma.product.findFirst({ where: { slug: String(req.params.slug), visible: true }, include: { image: true, ...featInc, industries: { include: { industry: true } } } });
  if (!p) throw notFound();
  const { industries, ...rest } = shape(p) as any;
  res.json({ success: true, data: { ...rest, industries: industries.filter((i: any) => i.industry.visible).map((i: any) => ({ slug: i.industry.slug, name: i.industry.name })), seo: await seoFor('product', p.id) } });
}));

publicRoutes.get('/industries', wrap(async (_req, res) => {
  const rows = await prisma.industry.findMany({ where: { visible: true }, orderBy: { order: 'asc' }, include: { image: true, ...featInc, products: { include: { product: true } } } });
  res.json({ success: true, data: rows.map((i: any) => ({ ...shape(i), products: i.products.filter((p: any) => p.product.visible).map((p: any) => ({ slug: p.product.slug, name: p.product.name })) })) });
}));
publicRoutes.get('/industries/:slug', wrap(async (req, res) => {
  const i = await prisma.industry.findFirst({ where: { slug: String(req.params.slug), visible: true }, include: { image: true, ...featInc, products: { include: { product: true } } } });
  if (!i) throw notFound();
  res.json({ success: true, data: { ...shape(i), products: i.products.filter((p) => p.product.visible).map((p) => ({ slug: p.product.slug, name: p.product.name, tagline: p.product.tagline })), seo: await seoFor('industry', i.id) } });
}));

publicRoutes.get('/services', wrap(async (_req, res) => {
  res.json({ success: true, data: await prisma.service.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }) });
}));
publicRoutes.get('/testimonials', wrap(async (_req, res) => {
  const rows = await prisma.testimonial.findMany({ where: { visible: true }, orderBy: { order: 'asc' }, include: { avatar: true } });
  res.json({ success: true, data: rows.map((t) => ({ ...t, avatar: mediaOut(t.avatar) })) });
}));
publicRoutes.get('/clients', wrap(async (_req, res) => {
  const rows = await prisma.client.findMany({ where: { visible: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }], include: { logo: true } });
  res.json({ success: true, data: rows.map((c) => ({ id: c.id, name: c.name, logo: mediaOut(c.logo)?.url ?? c.logoUrl ?? null, url: c.websiteUrl ?? null })) });
}));
publicRoutes.get('/pages/:slug', wrap(async (req, res) => {
  const p = await prisma.page.findFirst({ where: { slug: String(req.params.slug), status: 'PUBLISHED' } });
  if (!p) throw notFound();
  const sections = await prisma.section.findMany({ where: { pageId: p.id, visible: true }, orderBy: { order: 'asc' } });
  res.json({ success: true, data: { ...p, sections, seo: await seoFor('page', p.id) } });
}));
publicRoutes.get('/sections/:ownerKey', wrap(async (req, res) => {
  res.json({ success: true, data: await prisma.section.findMany({ where: { ownerKey: String(req.params.ownerKey), visible: true }, orderBy: { order: 'asc' } }) });
}));
publicRoutes.get('/sitemap', wrap(async (_req, res) => {
  const [products, industries, pages] = await Promise.all([
    prisma.product.findMany({ where: { visible: true }, select: { slug: true, updatedAt: true } }),
    prisma.industry.findMany({ where: { visible: true }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
  ]);
  res.json({ success: true, data: { products, industries, pages } });
}));
publicRoutes.get('/media/:id', wrap(async (req, res) => {
  const m = await prisma.media.findUnique({ where: { id: Number(req.params.id) || 0 } });
  if (!m) throw notFound();
  res.json({ success: true, data: withUrl(m) });
}));

publicRoutes.post('/leads', formLimiter, wrap(async (req, res) => {
  const b = leadPublic.parse(req.body);
  if (b.website) return res.status(201).json({ success: true, data: { received: true } }); // honeypot
  const clean = (s?: string) => (s ? stripTags(s).trim() || null : null);
  const created = await prisma.$transaction(async (tx) => {
    const sub = await tx.contactSubmission.create({
      data: { name: stripTags(b.name).trim(), company: clean(b.company), email: b.email.toLowerCase(), phone: clean(b.phone), industry: clean(b.industry), product: clean(b.product), message: clean(b.message), kind: b.kind, ip: req.ip?.slice(0, 64), userAgent: req.get('user-agent')?.slice(0, 255) },
    });
    await tx.lead.create({ data: { submissionId: sub.id, source: b.kind === 'demo' ? 'request-demo' : 'contact' } });
    return sub;
  });
  notifyNewLead(created);
  res.status(201).json({ success: true, data: { received: true } });
}));
