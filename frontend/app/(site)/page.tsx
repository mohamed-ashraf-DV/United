import Link from 'next/link';
import { api, getSite, SITE_URL } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { CinematicHero } from '@/features/hero/CinematicHero';
import { ProductRail } from '@/features/home/ProductRail';
import { IndustrySelector } from '@/features/home/IndustrySelector';
import { Stats, Services, Clients, CtaBand } from '@/components/Sections';
import { Reveal } from '@/components/Reveal';

export const revalidate = 60;
export const metadata = buildMetadata({ title: 'United For Tech Supplies | Fleet, IoT and field operations software', description: 'Track vehicles, machines and field teams on one platform. Software house in Egypt since 2012, serving Saudi Arabia since 2023.', path: '/' });

export default async function Home() {
  const [{ site, hero, homeHero, stats, cta, presence }, products, industries, services, clients] = await Promise.all([getSite(), api.products(), api.industries(), api.services(), api.clients().catch(() => [])]);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: SITE_URL, email: site.email, telephone: site.phone, foundingDate: String(site.founded), address: { '@type': 'PostalAddress', streetAddress: site.address } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <CinematicHero config={hero} />

      <section className="wrap pt-20 md:pt-28">
        <div className="grid gap-10 md:grid-cols-[1fr_1.3fr]">
          <p className="eyebrow">{homeHero.eyebrow}</p>
          <div>
            <h2 className="h-display text-[clamp(2rem,4.6vw,3.8rem)]">{homeHero.headline}</h2>
            <p className="mt-6 max-w-xl text-lg text-ink/70">{homeHero.description}</p>
          </div>
        </div>
        <div className="mt-16"><Stats stats={stats} /></div>
      </section>

      <section className="wrap py-20 md:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Products</p><h2 className="h-display mt-3 text-[clamp(2rem,4.6vw,3.6rem)]">Use one. Or connect them.</h2></div>
          <Link href="/products" className="text-sm underline underline-offset-4 hover:text-signal">All products</Link>
        </div>
        <Reveal><ProductRail products={products} /></Reveal>
      </section>

      <section className="wrap pb-20 md:pb-28">
        <p className="eyebrow">What we do</p>
        <h2 className="h-display mb-10 mt-3 max-w-3xl text-[clamp(2rem,4.6vw,3.6rem)]">Software, hardware and the firmware between them.</h2>
        <Services services={services} />
      </section>

      <IndustrySelector industries={industries} />

      <section className="wrap py-20 md:py-28">
        <div className="max-w-2xl">
          <div>
            <p className="eyebrow">Presence</p>
            <h2 className="h-display mt-3 text-[clamp(2rem,4vw,3.2rem)]">Built in Cairo. Running across regions.</h2>
            <ul className="mt-8 border-t border-line">
              {presence.map((p) => <li key={p.region} className="flex justify-between border-b border-line py-3"><span className="font-display text-xl">{p.region}</span><span className="text-ink/60">{p.note}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <Clients clients={clients} />

      <CtaBand {...cta} />
    </>
  );
}
