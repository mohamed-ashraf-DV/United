'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/types';
import { ProductVisual } from './ProductVisual';
import { Icon } from '@/components/Icon';

export function ProductRail({ products }: { products: Product[] }) {
  const [i, setI] = useState(0);
  const p = products[i];
  if (!p) return null;
  return (
    <div className="grid gap-0 rounded-lg border border-line shadow-card md:grid-cols-[300px_1fr]">
      <div role="tablist" aria-label="Products" className="flex overflow-x-auto border-b border-line md:block md:border-b-0 md:border-r">
        {products.map((x, n) => (
          <button key={x.slug} role="tab" aria-selected={n === i} onClick={() => setI(n)} onMouseEnter={() => setI(n)}
            className={`flex min-w-[170px] flex-1 items-baseline gap-3 border-line px-5 py-4 text-left transition-colors md:min-w-0 md:w-full md:border-b ${n === i ? 'bg-ink text-paper' : 'hover:bg-paper-2'}`}>
            <span className="font-mono text-[11px] opacity-60">{String(n + 1).padStart(2, '0')}</span>
            <span className="font-display text-lg">{x.name}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={p.slug} role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid lg:grid-cols-2">
          <div className="aspect-[5/3] bg-ink lg:aspect-auto lg:min-h-[340px]"><ProductVisual slug={p.slug} /></div>
          <div className="flex flex-col p-6 md:p-8">
            <h3 className="font-display text-3xl tracking-tight">{p.tagline}</h3>
            <p className="mt-3 text-ink/75">{p.summary}</p>
            <ul className="mt-5 space-y-2.5">
              {p.features.slice(0, 4).map((f) => (
                <li key={f.id} className="flex items-start gap-3 text-[15px]"><Icon name={f.icon} size={18} className="mt-0.5 shrink-0 text-signal" />{f.title}</li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center gap-4 pt-8">
              <Link href={`/products/${p.slug}`} className="btn-ink">Explore {p.name} <ArrowUpRight size={16} /></Link>
              <Link href={p.ctaUrl || '/request-demo'} className="text-sm underline underline-offset-4 hover:text-signal">{p.ctaLabel || 'Request a demo'}</Link>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
