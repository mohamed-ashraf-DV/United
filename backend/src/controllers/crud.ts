import { Router, type Request } from 'express';
import type { ZodTypeAny } from 'zod';
import { prisma } from '../config/db';
import { authenticate, can, csrfProtect } from '../middleware/auth';
import { wrap } from '../utils/async';
import { notFound } from '../utils/errors';
import { listQuery, id as idSchema } from '../validators/common';
import { audit } from '../services/audit';
import { cleanHtml } from '../utils/sanitize';
import type { Resource } from '../config/permissions';

type Body = Record<string, any>;

export interface CrudConfig {
  model: string;                 // prisma delegate name
  resource: Resource;
  entity: string;                // audit entity name / seo ownerType
  create: ZodTypeAny;
  update: ZodTypeAny;
  search?: string[];
  include?: Body;
  sortFields?: string[];
  defaultSort?: Body;
  hasSeo?: boolean;
  richTextFields?: string[];
  /** map validated body to prisma data; `update` tells nested relation writes to replace */
  map?: (b: Body, update: boolean) => Body;
}

const delegate = (name: string) => (prisma as any)[name];

export function crud(cfg: CrudConfig) {
  const r = Router();
  const d = () => delegate(cfg.model);
  const guard = [authenticate];
  const seoInclude = cfg.hasSeo;

  async function withSeo(rows: any[]) {
    if (!seoInclude || !rows.length) return rows;
    const seos = await prisma.seoMetadata.findMany({ where: { ownerType: cfg.entity, ownerId: { in: rows.map((x) => x.id) } } });
    const m = new Map(seos.map((s) => [s.ownerId, s]));
    return rows.map((x) => ({ ...x, seo: m.get(x.id) ?? null }));
  }

  function prepare(body: Body, update: boolean) {
    const { seo, ...rest } = body;
    for (const f of cfg.richTextFields ?? []) if (typeof rest[f] === 'string') rest[f] = cleanHtml(rest[f]);
    return { seo, data: cfg.map ? cfg.map(rest, update) : rest };
  }

  async function saveSeo(id: number, seo: Body | undefined) {
    if (!seoInclude || !seo) return;
    await prisma.seoMetadata.upsert({
      where: { ownerType_ownerId: { ownerType: cfg.entity, ownerId: id } },
      create: { ownerType: cfg.entity, ownerId: id, ...seo }, update: seo,
    });
  }

  r.get('/', guard, can(cfg.resource, 'read'), wrap(async (req, res) => {
    const q = listQuery.parse(req.query);
    const where: Body = {};
    if (q.q && cfg.search?.length) where.OR = cfg.search.map((f) => ({ [f]: { contains: q.q } }));
    if (q.status && cfg.model === 'page') where.status = q.status;
    let orderBy: Body = cfg.defaultSort ?? { id: 'desc' };
    if (q.sort) {
      const [f, dir] = q.sort.split(':');
      if (cfg.sortFields?.includes(f)) orderBy = { [f]: dir };
    }
    const [total, rows] = await Promise.all([
      d().count({ where }),
      d().findMany({ where, orderBy, skip: (q.page - 1) * q.limit, take: q.limit, include: cfg.include }),
    ]);
    res.json({ success: true, data: await withSeo(rows), meta: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) } });
  }));

  r.get('/:id', guard, can(cfg.resource, 'read'), wrap(async (req, res) => {
    const row = await d().findUnique({ where: { id: idSchema.parse(req.params.id) }, include: cfg.include });
    if (!row) throw notFound();
    res.json({ success: true, data: (await withSeo([row]))[0] });
  }));

  r.post('/', guard, csrfProtect, can(cfg.resource, 'write'), wrap(async (req: Request, res) => {
    const { seo, data } = prepare(cfg.create.parse(req.body) as Body, false);
    const row = await d().create({ data, include: cfg.include });
    await saveSeo(row.id, seo);
    await audit(req, 'create', cfg.entity, row.id, { after: data });
    res.status(201).json({ success: true, data: (await withSeo([row]))[0] });
  }));

  r.patch('/:id', guard, csrfProtect, can(cfg.resource, 'write'), wrap(async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const { seo, data } = prepare(cfg.update.parse(req.body) as Body, true);
    const before = await d().findUnique({ where: { id } });
    if (!before) throw notFound();
    const row = await d().update({ where: { id }, data, include: cfg.include });
    await saveSeo(id, seo);
    await audit(req, 'update', cfg.entity, id, { changed: Object.keys(data) });
    res.json({ success: true, data: (await withSeo([row]))[0] });
  }));

  r.delete('/:id', guard, csrfProtect, can(cfg.resource, 'delete'), wrap(async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const before = await d().findUnique({ where: { id } });
    if (!before) throw notFound();
    await d().delete({ where: { id } });
    if (seoInclude) await prisma.seoMetadata.deleteMany({ where: { ownerType: cfg.entity, ownerId: id } });
    await audit(req, 'delete', cfg.entity, id);
    res.json({ success: true, data: null });
  }));

  return r;
}
