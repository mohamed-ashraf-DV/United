import { z } from 'zod';
export const slug = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens');
export const id = z.coerce.number().int().positive();
export const url = z.string().trim().max(300).refine((v) => v.startsWith('/') || /^https?:\/\//i.test(v) || v.startsWith('#') || /^mailto:|^tel:/i.test(v), 'Invalid URL');
export const seo = z.object({
  title: z.string().max(200).nullish(),
  description: z.string().max(400).nullish(),
  ogImageId: z.number().int().positive().nullish(),
  canonicalUrl: z.string().max(400).nullish(),
  noindex: z.boolean().optional(),
}).optional();
export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
  sort: z.string().regex(/^[a-zA-Z]+:(asc|desc)$/).optional(),
  status: z.string().max(20).optional(),
});
