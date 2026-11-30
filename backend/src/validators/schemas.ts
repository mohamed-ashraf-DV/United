import { z } from 'zod';
import { slug, url, seo } from './common';

const ids = z.array(z.number().int().positive()).max(100);
const base = { order: z.number().int().min(0).max(100000).optional(), visible: z.boolean().optional() };

export const productCreate = z.object({
  slug, name: z.string().trim().min(1).max(120), tagline: z.string().max(240).nullish(), summary: z.string().max(600).nullish(),
  description: z.string().max(100000).nullish(), useCase: z.string().max(5000).nullish(), imageId: z.number().int().positive().nullish(),
  ctaLabel: z.string().max(80).nullish(), ctaUrl: url.nullish(), featureIds: ids.optional(), seo, ...base,
}).strict();
export const productUpdate = productCreate.partial().strict();

export const industryCreate = z.object({
  slug, name: z.string().trim().min(1).max(120), summary: z.string().max(600).nullish(), description: z.string().max(100000).nullish(),
  imageId: z.number().int().positive().nullish(), featureIds: ids.optional(), productIds: ids.optional(), seo, ...base,
}).strict();
export const industryUpdate = industryCreate.partial().strict();

export const featureCreate = z.object({ title: z.string().trim().min(1).max(160), description: z.string().max(600).nullish(), icon: z.string().max(60).nullish(), ...base }).strict();
export const featureUpdate = featureCreate.partial().strict();

export const serviceCreate = featureCreate;
export const serviceUpdate = featureUpdate;

export const testimonialCreate = z.object({
  author: z.string().trim().min(1).max(120), role: z.string().max(120).nullish(), company: z.string().max(120).nullish(),
  quote: z.string().trim().min(1).max(2000), avatarId: z.number().int().positive().nullish(), ...base,
}).strict();
export const testimonialUpdate = testimonialCreate.partial().strict();

const safeUrl = z.string().trim().max(500).refine((v) => v === '' || /^(https?:\/\/|\/)/i.test(v), 'Must start with http(s):// or /');
export const clientCreate = z.object({
  name: z.string().trim().min(1).max(160), logoId: z.number().int().positive().nullish(),
  logoUrl: safeUrl.nullish(), websiteUrl: safeUrl.nullish(), ...base,
}).strict();
export const clientUpdate = clientCreate.partial().strict();

export const pageCreate = z.object({
  slug, title: z.string().trim().min(1).max(200), status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  content: z.string().max(500000).nullish(), template: z.string().max(40).optional(), seo,
}).strict();
export const pageUpdate = pageCreate.partial().strict();

export const sectionCreate = z.object({
  pageId: z.number().int().positive().nullish(), ownerKey: z.string().max(60).nullish(), type: z.string().trim().min(1).max(60),
  data: z.record(z.string(), z.unknown()), ...base,
}).strict().refine((v) => v.pageId || v.ownerKey, 'pageId or ownerKey is required');
export const sectionUpdate = z.object({
  pageId: z.number().int().positive().nullish(), ownerKey: z.string().max(60).nullish(), type: z.string().max(60).optional(),
  data: z.record(z.string(), z.unknown()).optional(), ...base,
}).strict();

export const navCreate = z.object({
  parentId: z.number().int().positive().nullish(), label: z.string().trim().min(1).max(100), url, location: z.enum(['HEADER', 'FOOTER']).optional(), ...base,
}).strict();
export const navUpdate = navCreate.partial().strict();

export const mediaUpdate = z.object({ altText: z.string().max(300).nullish(), filename: z.string().trim().min(1).max(255).optional() }).strict();

export const settingUpsert = z.object({ value: z.unknown(), group: z.string().max(40).optional() }).strict();

export const leadPublic = z.object({
  name: z.string().trim().min(2).max(120), company: z.string().trim().max(160).optional().or(z.literal('')),
  email: z.string().trim().email().max(190), phone: z.string().trim().max(40).regex(/^[0-9+()\-\s.]*$/, 'Invalid phone').optional().or(z.literal('')),
  industry: z.string().trim().max(80).optional().or(z.literal('')), product: z.string().trim().max(80).optional().or(z.literal('')),
  message: z.string().trim().max(3000).optional().or(z.literal('')), kind: z.enum(['demo', 'contact']).default('demo'),
  website: z.string().max(200).optional(), // honeypot
}).strict();

export const leadUpdate = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED']).optional(), notes: z.string().max(5000).nullish(), assignedTo: z.number().int().positive().nullish(),
}).strict();

export const passwordRule = z.string().min(10, 'At least 10 characters').max(128)
  .refine((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), 'Use upper case, lower case and a number');

export const userCreate = z.object({ email: z.string().email().max(190).transform((s) => s.toLowerCase()), name: z.string().trim().min(1).max(120), password: passwordRule, role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER']), isActive: z.boolean().optional() }).strict();
export const userUpdate = z.object({ name: z.string().trim().min(1).max(120).optional(), password: passwordRule.optional(), role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER']).optional(), isActive: z.boolean().optional() }).strict();
export const loginBody = z.object({ email: z.string().email().max(190).transform((s) => s.toLowerCase()), password: z.string().min(1).max(128) }).strict();
