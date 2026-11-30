import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero } from '@/components/Sections';
import { Icon } from '@/components/Icon';

export const revalidate = 60;
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const i = await api.industry((await params).slug);
  return i ? buildMetadata({ title: i.name, description: i.summary, path: `/industries/${i.slug}`, seo: i.seo, image: i.image?.url }) : {};
}
export default async function IndustryPage({ params }: P) {
  const i = await api.industry((await params).slug);
  if (!i) notFound();
  return (
    <>
      <PageHero eyebrow="Industry" title={i.name} text={i.summary} />
      <section className="wrap grid gap-12 py-14 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {i.description && <div className="prose-cms mb-10" dangerouslySetInnerHTML={{ __html: i.description }} />}
          <p className="eyebrow">Products for {i.name}</p>
          <ul className="mt-4 border-t border-line">{i.products.map((p) => <li key={p.slug} className="border-b border-line"><Link href={`/products/${p.slug}`} className="flex items-baseline justify-between py-4 hover:text-signal"><span className="font-display text-2xl">{p.name}</span><span className="text-sm text-ink/60">{p.tagline}</span></Link></li>)}</ul>
        </div>
        <div>
          <p className="eyebrow">What it covers</p>
          <ul className="mt-4 border-t border-line">{i.features.map((f) => <li key={f.id} className="flex gap-4 border-b border-line py-4"><Icon name={f.icon} size={20} className="mt-0.5 shrink-0 text-signal" /><div><div className="font-medium">{f.title}</div><div className="text-sm text-ink/60">{f.description}</div></div></li>)}</ul>
          <Link href={`/request-demo?industry=${i.slug}`} className="btn-signal mt-8">Request a demo</Link>
        </div>
      </section>
    </>
  );
}
