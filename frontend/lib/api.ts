import type { Product, Industry, Service, NavItem, SiteSettings, CinematicHeroConfig, ClientItem } from '@/types';

const BASE = process.env.BACKEND_URL || 'http://localhost:4000';
export const SITE_URL = process.env.APP_URL || 'http://localhost:3000';

async function get<T>(path: string, tags: string[] = []): Promise<T> {
  const res = await fetch(`${BASE}/api/v1/public${path}`, { next: { revalidate: 60, tags: ['cms', ...tags] } });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()).data as T;
}
async function getOrNull<T>(path: string, tags: string[] = []): Promise<T | null> {
  const res = await fetch(`${BASE}/api/v1/public${path}`, { next: { revalidate: 60, tags: ['cms', ...tags] } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()).data as T;
}

export const api = {
  settings: () => get<Record<string, any>>('/settings', ['settings']),
  navigation: () => get<{ header: NavItem[]; footer: NavItem[] }>('/navigation', ['nav']),
  products: () => get<Product[]>('/products', ['products']),
  product: (slug: string) => getOrNull<Product>(`/products/${encodeURIComponent(slug)}`, ['products']),
  industries: () => get<Industry[]>('/industries', ['industries']),
  industry: (slug: string) => getOrNull<Industry>(`/industries/${encodeURIComponent(slug)}`, ['industries']),
  services: () => get<Service[]>('/services', ['services']),
  clients: () => get<ClientItem[]>('/clients', ['clients']),
  testimonials: () => get<any[]>('/testimonials', ['testimonials']),
  page: (slug: string) => getOrNull<any>(`/pages/${encodeURIComponent(slug)}`, ['pages']),
  sitemap: () => get<{ products: { slug: string; updatedAt: string }[]; industries: { slug: string; updatedAt: string }[]; pages: { slug: string; updatedAt: string }[] }>('/sitemap'),
};

export async function getSite() {
  const s = await api.settings();
  return {
    site: s.site as SiteSettings,
    hero: s.cinematic_hero as CinematicHeroConfig,
    homeHero: s['home.hero'] as { eyebrow: string; headline: string; description: string },
    stats: (s['home.stats'] ?? []) as { value: number; suffix?: string; label: string; format?: string }[],
    cta: s['home.cta'] as { headline: string; description: string; cta: { label: string; url: string } },
    footer: s.footer as { blurb: string; legal: string },
    presence: (s.presence ?? []) as { region: string; note: string }[],
  };
}
