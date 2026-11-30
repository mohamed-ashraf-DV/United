import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { api, getSite } from '@/lib/api';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ site, footer }, nav, products] = await Promise.all([getSite(), api.navigation(), api.products()]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">Skip to content</a>
      <Header items={nav.header} name={site.name} />
      <main id="main">{children}</main>
      <Footer site={site} footer={footer} items={nav.footer} productLinks={products.map((p) => ({ slug: p.slug, name: p.name }))} />
    </>
  );
}
