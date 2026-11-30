import type { MetadataRoute } from 'next';
import { api, SITE_URL } from '@/lib/api';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await api.sitemap();
  const fixed = ['', '/about', '/products', '/industries', '/contact', '/request-demo'].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 }));
  return [
    ...fixed,
    ...s.products.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...s.industries.map((p) => ({ url: `${SITE_URL}/industries/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
    ...s.pages.filter((p) => p.slug !== 'about').map((p) => ({ url: `${SITE_URL}/p/${p.slug}`, lastModified: p.updatedAt, priority: 0.4 })),
  ];
}
