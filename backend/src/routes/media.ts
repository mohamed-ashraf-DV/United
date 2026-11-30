import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { authenticate, can, csrfProtect } from '../middleware/auth';
import { upload, sniff, imageSize } from '../middleware/upload';
import { wrap } from '../utils/async';
import { badRequest, notFound } from '../utils/errors';
import { id as idSchema, listQuery } from '../validators/common';
import { mediaUpdate } from '../validators/schemas';
import { audit } from '../services/audit';

export const uploadDir = path.resolve(env.UPLOAD_DIR);
export const withUrl = <T extends { storedName: string }>(m: T) => ({ ...m, url: `/uploads/${m.storedName}` });
const safeName = (n: string) => n.replace(/[^\w.\- ]+/g, '_').slice(0, 200) || 'file';

export const media = Router();
media.use(authenticate);

media.get('/', can('media', 'read'), wrap(async (req, res) => {
  const q = listQuery.parse(req.query);
  const where = q.q ? { OR: [{ filename: { contains: q.q } }, { altText: { contains: q.q } }] } : {};
  const [total, rows] = await Promise.all([
    prisma.media.count({ where }),
    prisma.media.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.limit, take: q.limit }),
  ]);
  res.json({ success: true, data: rows.map(withUrl), meta: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) } });
}));

media.get('/:id', can('media', 'read'), wrap(async (req, res) => {
  const m = await prisma.media.findUnique({ where: { id: idSchema.parse(req.params.id) } });
  if (!m) throw notFound();
  res.json({ success: true, data: withUrl(m) });
}));

async function store(file: Express.Multer.File) {
  const kind = sniff(file.buffer);
  if (!kind || kind.mime !== file.mimetype) throw badRequest('File content does not match its type', 'FILE_TYPE_MISMATCH');
  const storedName = `${crypto.randomBytes(16).toString('hex')}.${kind.ext}`;
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, storedName), file.buffer, { flag: 'wx' });
  return { storedName, kind, dims: imageSize(file.buffer, kind.mime) };
}

media.post('/', csrfProtect, can('media', 'write'), upload.single('file'), wrap(async (req, res) => {
  if (!req.file) throw badRequest('No file uploaded', 'FILE_REQUIRED');
  const { storedName, kind, dims } = await store(req.file);
  const altText = typeof req.body?.altText === 'string' ? req.body.altText.slice(0, 300) : null;
  const m = await prisma.media.create({
    data: { filename: safeName(req.file.originalname), storedName, mimeType: kind.mime, size: req.file.size, width: dims.width, height: dims.height, altText, uploadedBy: req.user!.id },
  });
  await audit(req, 'create', 'media', m.id);
  res.status(201).json({ success: true, data: withUrl(m) });
}));

media.put('/:id/file', csrfProtect, can('media', 'write'), upload.single('file'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const old = await prisma.media.findUnique({ where: { id } });
  if (!old) throw notFound();
  if (!req.file) throw badRequest('No file uploaded', 'FILE_REQUIRED');
  const { storedName, kind, dims } = await store(req.file);
  const m = await prisma.media.update({ where: { id }, data: { storedName, mimeType: kind.mime, size: req.file.size, width: dims.width ?? null, height: dims.height ?? null } });
  await fs.rm(path.join(uploadDir, old.storedName), { force: true });
  await audit(req, 'replace', 'media', id);
  res.json({ success: true, data: withUrl(m) });
}));

media.patch('/:id', csrfProtect, can('media', 'write'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const m = await prisma.media.update({ where: { id }, data: mediaUpdate.parse(req.body) });
  await audit(req, 'update', 'media', id);
  res.json({ success: true, data: withUrl(m) });
}));

media.delete('/:id', csrfProtect, can('media', 'delete'), wrap(async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const m = await prisma.media.findUnique({ where: { id } });
  if (!m) throw notFound();
  await prisma.media.delete({ where: { id } });
  await fs.rm(path.join(uploadDir, m.storedName), { force: true });
  await audit(req, 'delete', 'media', id);
  res.json({ success: true, data: null });
}));
