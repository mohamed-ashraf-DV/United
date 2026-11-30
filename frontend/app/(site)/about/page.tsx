import { api, getSite } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { PageHero, Stats, Clients } from '@/components/Sections';
export const revalidate = 60;
export const metadata = buildMetadata({ title: 'About', description: 'A software house in Egypt since 2012, serving Saudi Arabia since 2023.', path: '/about' });

const reasons = [
  ['Proven track record', 'More than a decade of execution across software, hardware and field operations.'],
  ['Regional market experience', 'A strong presence in Egypt and Saudi Arabia, with channel reach beyond both markets.'],
  ['Flexible deployment', 'Ready-made platforms as SaaS or on-premise, based on operational needs.'],
  ['Integrated ecosystem', 'Our products connect operations, maintenance, assets, devices and analytics in one flow.'],
  ['Engineering depth', 'From firmware and hardware design to enterprise applications and AI-driven systems.'],
  ['Customer-centric support', 'Responsive service, continuous enhancement and long-term partnership.'],
];
export default async function About() {
  const [{ stats, presence }, page, clients] = await Promise.all([getSite(), api.page('about'), api.clients().catch(() => [])]);
  return (
    <>
      <PageHero eyebrow="About" title="We do not just deliver technology. We design measurable business value." />
      <section className="wrap grid gap-12 py-14 lg:grid-cols-[1.2fr_1fr]">
        <div className="prose-cms" dangerouslySetInnerHTML={{ __html: page?.content ?? '' }} />
        <ul className="border-t border-line">{presence.map((p) => <li key={p.region} className="flex justify-between border-b border-line py-3"><span className="font-display text-xl">{p.region}</span><span className="text-ink/60">{p.note}</span></li>)}</ul>
      </section>
      <div className="wrap"><Stats stats={stats} /></div>
      <section className="wrap py-16">
        <p className="eyebrow">Why United</p>
        <div className="mt-6 grid border-t border-line md:grid-cols-2">{reasons.map(([t, d], i) => <div key={t} className="border-b border-line py-6 md:pr-10"><span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, '0')}</span><h3 className="mt-1 font-display text-2xl">{t}</h3><p className="mt-1 text-ink/65">{d}</p></div>)}</div>
      </section>
      <Clients clients={clients} />
    </>
  );
}
