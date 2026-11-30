'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Industry } from '@/types';
import { Icon } from '@/components/Icon';

export function IndustrySelector({ industries }: { industries: Industry[] }) {
  const [i, setI] = useState(0);
  const x = industries[i];
  if (!x) return null;
  return (
    <div className="bg-ink text-paper">
      <div className="wrap py-20 md:py-28">
        <p className="eyebrow !text-paper/50">Industries</p>
        <h2 className="h-display mt-3 max-w-3xl text-[clamp(2rem,5vw,4rem)]">Pick your industry. See what changes.</h2>
        <div role="tablist" aria-label="Industries" className="mt-10 flex flex-wrap gap-2">
          {industries.map((n, k) => (
            <button key={n.slug} role="tab" aria-selected={k === i} onClick={() => setI(k)}
              className={`border px-4 py-2 text-[15px] transition-colors ${k === i ? 'border-signal bg-signal text-white' : 'border-paper/25 hover:border-paper/60'}`}>{n.name}</button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={x.slug} role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="mt-10 grid gap-10 border-t border-paper/15 pt-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h3 className="font-display text-3xl tracking-tight">{x.name}</h3>
              <p className="mt-3 max-w-lg text-paper/70">{x.summary}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {x.products.map((p) => <Link key={p.slug} href={`/products/${p.slug}`} className="border border-paper/25 px-3 py-1.5 font-mono text-xs uppercase tracking-wider hover:border-signal hover:text-signal">{p.name}</Link>)}
              </div>
              <Link href={`/industries/${x.slug}`} className="mt-8 inline-block text-signal underline underline-offset-4">See how it works in {x.name}</Link>
            </div>
            <ul className="divide-y divide-paper/10 border border-paper/15">
              {x.features.map((f) => (
                <li key={f.id} className="flex gap-4 p-4"><Icon name={f.icon} size={20} className="mt-0.5 shrink-0 text-signal" />
                  <div><div className="font-medium">{f.title}</div><div className="text-sm text-paper/60">{f.description}</div></div></li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
