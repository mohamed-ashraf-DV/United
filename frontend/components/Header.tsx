'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ChevronDown } from 'lucide-react';
import { Brand } from '@/components/Brand';
import type { NavItem } from '@/types';

export function Header({ items, name }: { items: NavItem[]; name: string }) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<number | null>(null);
  const path = usePathname();
  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white shadow-[0_1px_0_rgba(10,42,66,0.04)]">
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/" aria-label={`${name} home`}><Brand size={34} /></Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {items.map((i) => (
            <div key={i.id} className="relative" onMouseEnter={() => setSub(i.id)} onMouseLeave={() => setSub(null)}>
              <Link href={i.url} className={`flex items-center gap-1 px-3 py-2 text-[15px] transition-colors hover:text-signal ${path === i.url || path.startsWith(i.url + '/') ? 'text-ink' : 'text-ink/70'}`}>
                {i.label}{i.children.length > 0 && <ChevronDown size={14} />}
              </Link>
              {i.children.length > 0 && sub === i.id && (
                <div className="absolute left-0 top-full min-w-56 rounded-lg border border-line bg-white p-1.5 shadow-pop">
                  {i.children.map((c) => <Link key={c.id} href={c.url} className="block rounded-md px-3 py-2 text-sm hover:bg-paper-2">{c.label}</Link>)}
                </div>
              )}
            </div>
          ))}
          <Link href="/request-demo" className="btn-ink ml-3 !py-2">Request a demo</Link>
        </nav>
        <button className="p-2 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Mobile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-paper px-5 pb-10 pt-4 md:hidden">
            {items.map((i) => (
              <div key={i.id} className="border-b border-line">
                <Link href={i.url} className="block py-4 font-display text-2xl font-semibold tracking-tight">{i.label}</Link>
                {i.children.map((c) => <Link key={c.id} href={c.url} className="block pb-3 pl-3 text-ink/70">{c.label}</Link>)}
              </div>
            ))}
            <Link href="/request-demo" className="btn-signal mt-8 w-full">Request a demo</Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
