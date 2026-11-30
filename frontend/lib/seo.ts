import type { Metadata } from 'next';
import { SITE_URL } from './api';
import type { Seo } from '@/types';

export function buildMetadata(o: { title: string; description?: string | null; path: string; seo?: Seo | null; image?: string | null }): Metadata {
  const title = o.seo?.title || o.title;
  const description = o.seo?.description || o.description || undefined;
  const canonical = o.seo?.canonicalUrl || `${SITE_URL}${o.path}`;
  const image = o.seo?.ogImage?.url || o.image || '/images/og-default.png';
  return {
    title, description, alternates: { canonical },
    robots: o.seo?.noindex ? { index: false, follow: false } : undefined,
    openGraph: { title, description, url: canonical, siteName: 'United For Tech Supplies', type: 'website', images: [{ url: image }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
