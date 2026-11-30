import Link from 'next/link';
import Image from 'next/image';
import type { NavItem, SiteSettings } from '@/types';

export function Footer({ site, footer, items, productLinks }: { site: SiteSettings; footer: { blurb: string; legal: string }; items: NavItem[]; productLinks: { slug: string; name: string }[] }) {
  return (
    <footer className="bg-ink text-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="inline-block rounded-lg bg-white p-3"><Image src="/brand/logo-full.png" alt="United Tech Supplies" width={595} height={623} className="h-24 w-auto" /></div>
          <p className="mt-5 max-w-xs text-paper/70">{footer.blurb}</p>
        </div>
        <div>
          <div className="eyebrow !text-paper/50">Products</div>
          <ul className="mt-4 space-y-2">{productLinks.map((p) => <li key={p.slug}><Link className="hover:text-signal" href={`/products/${p.slug}`}>{p.name}</Link></li>)}</ul>
        </div>
        <div>
          <div className="eyebrow !text-paper/50">Company</div>
          <ul className="mt-4 space-y-2">
            <li><Link className="hover:text-signal" href="/about">About</Link></li>
            <li><Link className="hover:text-signal" href="/industries">Industries</Link></li>
            <li><Link className="hover:text-signal" href="/contact">Contact</Link></li>
            {items.map((i) => <li key={i.id}><Link className="hover:text-signal" href={i.url}>{i.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <div className="eyebrow !text-paper/50">Contact</div>
          <address className="mt-4 space-y-2 not-italic text-paper/80">
            <a className="block hover:text-signal" href={`mailto:${site.email}`}>{site.email}</a>
            <a className="block hover:text-signal" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
            <div>{site.address}</div>
          </address>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="wrap flex flex-col justify-between gap-2 py-5 text-sm text-paper/50 md:flex-row">
          <span>© {new Date().getFullYear()} {footer.legal}</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Cairo · Riyadh</span>
        </div>
      </div>
    </footer>
  );
}
