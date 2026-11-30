import Link from 'next/link';
import { Reveal } from './Reveal';
import { Counter } from './Counter';
import { Icon } from './Icon';
import type { ClientItem, Service } from '@/types';

export function PageHero({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string | null }) {
  return (
    <section className="border-b border-line">
      <div className="wrap py-16 md:py-24">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="h-display mt-3 max-w-4xl text-[clamp(2.4rem,6vw,5rem)]">{title}</h1>
        {text && <p className="mt-6 max-w-2xl text-lg text-ink/70">{text}</p>}
      </div>
    </section>
  );
}

export function Stats({ stats }: { stats: { value: number; suffix?: string; label: string; format?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 border-t border-line lg:grid-cols-4">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.06} className="border-b border-r border-line p-6 last:border-r-0 lg:border-b-0">
          <dt className="eyebrow order-2">{s.label}</dt>
          <dd className="mt-2 font-display text-5xl tracking-tightest md:text-6xl"><Counter value={s.value} suffix={s.suffix} plain={s.format === 'year'} /></dd>
        </Reveal>
      ))}
    </dl>
  );
}

export function Services({ services }: { services: Service[] }) {
  return (
    <ol className="border-t border-line">
      {services.map((s, i) => (
        <Reveal key={s.id}>
          <li className="grid items-baseline gap-2 border-b border-line py-6 md:grid-cols-[80px_1fr_1.2fr] md:gap-8">
            <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="flex items-center gap-3 font-display text-2xl tracking-tight"><Icon name={s.icon} size={20} className="text-signal" />{s.title}</h3>
            <p className="text-ink/70">{s.description}</p>
          </li>
        </Reveal>
      ))}
    </ol>
  );
}

export function Clients({ clients, title = 'Trusted by leading companies' }: { clients: ClientItem[]; title?: string }) {
  if (!clients.length) return null;
  return (
    <section aria-labelledby="clients-title" className="wrap py-16 md:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Our clients</p>
        <h2 id="clients-title" className="h-display mt-3 text-[clamp(1.8rem,3.4vw,2.6rem)]">{title}</h2>
      </div>
      <ul className="mt-10 flex flex-wrap justify-center gap-3">
        {clients.map((c) => {
          const inner = c.logo
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={c.logo} alt={c.name} className="max-h-14 w-auto max-w-full object-contain" loading="lazy" />
            : <span className="text-center font-display text-base font-bold text-ink/70">{c.name}</span>;
          const cls = 'flex h-28 items-center justify-center rounded-lg border border-line bg-white px-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-pop';
          return <li key={c.id} className="w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.5rem)] lg:w-[calc(25%-0.5625rem)]">{c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className={cls} aria-label={c.name}>{inner}</a> : <div className={cls}>{inner}</div>}</li>;
        })}
      </ul>
    </section>
  );
}

export function CtaBand({ headline, description, cta }: { headline: string; description: string; cta: { label: string; url: string } }) {
  return (
    <section className="bg-signal text-white">
      <div className="wrap grid items-end gap-8 py-16 md:grid-cols-[1.4fr_1fr] md:py-24">
        <h2 className="h-display text-[clamp(2.2rem,5vw,4.2rem)]">{headline}</h2>
        <div>
          <p className="text-lg text-white/90">{description}</p>
          <Link href={cta.url} className="btn mt-6 bg-ink text-paper hover:bg-graphite">{cta.label}</Link>
        </div>
      </div>
    </section>
  );
}
