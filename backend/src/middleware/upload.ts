import multer from 'multer';
import { env } from '../config/env';
import { badRequest } from '../utils/errors';

export const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'video/mp4', 'video/webm']);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) return cb(badRequest('File type not allowed', 'FILE_TYPE_NOT_ALLOWED'));
    cb(null, true);
  },
});

/** Detect the real type from magic bytes; never trust the client-provided MIME. */
export function sniff(buf: Buffer): { mime: string; ext: string } | null {
  const h = (n: number) => buf.subarray(0, n);
  if (h(3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { mime: 'image/jpeg', ext: 'jpg' };
  if (h(8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: 'image/png', ext: 'png' };
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return { mime: 'image/webp', ext: 'webp' };
  if (['GIF87a', 'GIF89a'].includes(buf.subarray(0, 6).toString('ascii'))) return { mime: 'image/gif', ext: 'gif' };
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') return { mime: 'application/pdf', ext: 'pdf' };
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') return { mime: 'video/mp4', ext: 'mp4' };
  if (h(4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return { mime: 'video/webm', ext: 'webm' };
  return null;
}

export function imageSize(buf: Buffer, mime: string): { width?: number; height?: number } {
  try {
    if (mime === 'image/png') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (mime === 'image/gif') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    if (mime === 'image/jpeg') {
      let o = 2;
      while (o < buf.length) {
        if (buf[o] !== 0xff) break;
        const m = buf[o + 1];
        const len = buf.readUInt16BE(o + 2);
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: buf.readUInt16BE(o + 5), width: buf.readUInt16BE(o + 7) };
        o += 2 + len;
      }
    }
  } catch { /* ignore */ }
  return {};
}
