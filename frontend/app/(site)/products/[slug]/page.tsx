import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { ProductVisual } from '@/features/home/ProductVisual';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';

export const revalidate = 60;
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  const p = await api.product((await params).slug);
  if (!p) return {};
  return buildMetadata({ title: `${p.name}: ${p.tagline ?? ''}`.trim(), description: p.summary, path: `/products/${p.slug}`, seo: p.seo, image: p.image?.url });
}

export default async function ProductPage({ params }: P) {
  const p = await api.product((await params).slug);
  if (!p) notFound();
  return (
    <>
      <section className="bg-ink text-paper">
        <div className="wrap grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
          <div>
            <p className="eyebrow !text-paper/50"><Link href="/products" className="hover:text-signal">Products</Link> / {p.name}</p>
            <h1 className="h-display mt-4 text-[clamp(2.6rem,6vw,5rem)]">{p.name}</h1>
            <p className="mt-4 text-xl text-paper/80">{p.tagline}</p>
            <div className="mt-8 flex gap-3"><Link href={p.ctaUrl || '/request-demo'} className="btn-signal">{p.ctaLabel || 'Request a demo'}</Link><Link href="/contact" className="btn-line text-paper">Talk to us</Link></div>
          </div>
          <div className="aspect-[5/3] border border-paper/15">{p.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image.url} alt={p.image.alt ?? p.name} className="h-full w-full object-cover" /> : <ProductVisual slug={p.slug} />}</div>
        </div>
      </section>
      <section className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-[1.2fr_1fr]">
        <Reveal><div className="prose-cms" dangerouslySetInnerHTML={{ __html: p.description ?? '' }} /></Reveal>
        <div>
          <p className="eyebrow">Key capabilities</p>
          <ul className="mt-4 border-t border-line">
            {p.features.map((f) => <li key={f.id} className="flex gap-4 border-b border-line py-4"><Icon name={f.icon} size={20} className="mt-0.5 shrink-0 text-signal" /><div><div className="font-medium">{f.title}</div><div className="text-sm text-ink/60">{f.description}</div></div></li>)}
          </ul>
        </div>
      </section>
      {p.useCase && (
        <section className="border-y border-line bg-paper-2">
          <div className="wrap grid gap-6 py-14 md:grid-cols-[1fr_2fr]"><p className="eyebrow">In practice</p><p className="font-display text-2xl leading-snug md:text-3xl">{p.useCase}</p></div>
        </section>
      )}
      {!!p.industries?.length && (
        <section className="wrap py-14"><p className="eyebrow">Used in</p>
          <div className="mt-4 flex flex-wrap gap-2">{p.industries.map((i) => <Link key={i.slug} href={`/industries/${i.slug}`} className="border border-line px-3 py-1.5 hover:border-ink">{i.name}</Link>)}</div></section>
      )}
    </>
  );
}
