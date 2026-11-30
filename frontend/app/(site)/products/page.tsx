import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero } from '@/components/Sections';
import { Reveal } from '@/components/Reveal';
import { ProductVisual } from '@/features/home/ProductVisual';

export const revalidate = 60;
export const metadata = buildMetadata({ title: 'Products', description: 'AgentLink, Fleet & IoT, Nexora VMS, Retail Execution, Facility Management and Custom SaaS.', path: '/products' });

export default async function Products() {
  const products = await api.products();
  return (
    <>
      <PageHero eyebrow="Products" title="Software for the people, vehicles and machines that do the work." text="Each product works alone. Together they share one view of operations." />
      <div className="wrap py-10">
        {products.map((p, i) => (
          <Reveal key={p.slug}>
            <Link href={`/products/${p.slug}`} className="group grid items-center gap-6 border-b border-line py-8 md:grid-cols-[60px_1.2fr_1fr]">
              <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="font-display text-4xl tracking-tight transition-colors group-hover:text-signal">{p.name}</h2>
                <p className="mt-2 text-lg text-ink/70">{p.tagline}</p>
                <p className="mt-3 max-w-xl text-ink/60">{p.summary}</p>
              </div>
              <div className="aspect-[5/3] overflow-hidden"><ProductVisual slug={p.slug} /></div>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
