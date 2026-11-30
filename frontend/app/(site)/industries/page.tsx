import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero } from '@/components/Sections';
import { Reveal } from '@/components/Reveal';

export const revalidate = 60;
export const metadata = buildMetadata({ title: 'Industries', description: 'FMCG and retail, logistics, pharmaceuticals, facility management, maintenance and security.', path: '/industries' });

export default async function Industries() {
  const list = await api.industries();
  return (
    <>
      <PageHero eyebrow="Industries" title="Different operations. The same need to see what is happening." />
      <div className="wrap py-10">
        {list.map((x, i) => (
          <Reveal key={x.slug}>
            <Link href={`/industries/${x.slug}`} className="group grid gap-4 border-b border-line py-7 md:grid-cols-[60px_1fr_1.2fr_auto] md:items-center">
              <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="font-display text-3xl tracking-tight group-hover:text-signal">{x.name}</h2>
              <p className="text-ink/65">{x.summary}</p>
              <span className="text-sm underline underline-offset-4">View</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
