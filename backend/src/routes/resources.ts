import { Router } from 'express';
import { crud } from '../controllers/crud';
import * as s from '../validators/schemas';
import { prisma } from '../config/db';

const featureRel = (ids: number[]) => ids.map((featureId, order) => ({ featureId, order }));

export const resources = Router();

resources.use('/products', crud({
  model: 'product', resource: 'products', entity: 'product', create: s.productCreate, update: s.productUpdate,
  search: ['name', 'slug', 'summary'], sortFields: ['name', 'order', 'createdAt', 'id'], defaultSort: { order: 'asc' }, hasSeo: true,
  richTextFields: ['description', 'useCase'], include: { image: true, features: { include: { feature: true }, orderBy: { order: 'asc' } } },
  map: ({ featureIds, ...rest }, update) => featureIds === undefined ? rest
    : { ...rest, features: update ? { deleteMany: {}, create: featureRel(featureIds) } : { create: featureRel(featureIds) } },
}));

resources.use('/industries', crud({
  model: 'industry', resource: 'industries', entity: 'industry', create: s.industryCreate, update: s.industryUpdate,
  search: ['name', 'slug', 'summary'], sortFields: ['name', 'order', 'createdAt', 'id'], defaultSort: { order: 'asc' }, hasSeo: true,
  richTextFields: ['description'],
  include: { image: true, features: { include: { feature: true }, orderBy: { order: 'asc' } }, products: { include: { product: { select: { id: true, name: true, slug: true } } } } },
  map: ({ featureIds, productIds, ...rest }, update) => {
    const out: Record<string, unknown> = { ...rest };
    if (featureIds !== undefined) out.features = update ? { deleteMany: {}, create: featureRel(featureIds) } : { create: featureRel(featureIds) };
    if (productIds !== undefined) out.products = update ? { deleteMany: {}, create: productIds.map((productId: number) => ({ productId })) } : { create: productIds.map((productId: number) => ({ productId })) };
    return out;
  },
}));

resources.use('/features', crud({ model: 'feature', resource: 'features', entity: 'feature', create: s.featureCreate, update: s.featureUpdate, search: ['title'], sortFields: ['title', 'order', 'id'], defaultSort: { order: 'asc' } }));
resources.use('/services', crud({ model: 'service', resource: 'services', entity: 'service', create: s.serviceCreate, update: s.serviceUpdate, search: ['title'], sortFields: ['title', 'order', 'id'], defaultSort: { order: 'asc' } }));
resources.use('/testimonials', crud({ model: 'testimonial', resource: 'testimonials', entity: 'testimonial', create: s.testimonialCreate, update: s.testimonialUpdate, search: ['author', 'company'], sortFields: ['order', 'id'], defaultSort: { order: 'asc' }, include: { avatar: true } }));
resources.use('/clients', crud({ model: 'client', resource: 'clients', entity: 'client', create: s.clientCreate, update: s.clientUpdate, search: ['name'], sortFields: ['name', 'order', 'id'], defaultSort: { order: 'asc' }, include: { logo: true } }));
resources.use('/pages', crud({
  model: 'page', resource: 'pages', entity: 'page', create: s.pageCreate, update: s.pageUpdate, search: ['title', 'slug'], sortFields: ['title', 'updatedAt', 'id'], hasSeo: true, richTextFields: ['content'],
  map: (b) => (b.status === 'PUBLISHED' ? { ...b, publishedAt: new Date() } : b),
}));
resources.use('/sections', crud({ model: 'section', resource: 'sections', entity: 'section', create: s.sectionCreate, update: s.sectionUpdate, search: ['type', 'ownerKey'], sortFields: ['order', 'id'], defaultSort: { order: 'asc' } }));
resources.use('/navigation', crud({ model: 'navigationItem', resource: 'navigation', entity: 'navigation', create: s.navCreate, update: s.navUpdate, search: ['label'], sortFields: ['order', 'id'], defaultSort: { order: 'asc' } }));
void prisma;
