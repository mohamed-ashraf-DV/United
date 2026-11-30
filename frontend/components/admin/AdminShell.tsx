'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { LayoutDashboard, Home, FileText, Package, Factory, Navigation, Image as Img, Inbox, Users, Settings, ScrollText, LogOut, Star, Wrench, ListChecks, Building2, ChevronDown, Menu, X } from 'lucide-react';
import { get, post } from '@/lib/adminApi';
import { Brand } from '@/components/Brand';

interface Me { user: { id: number; email: string; name: string; role: string }; permissions: string[] }
const Ctx = createContext<Me | null>(null);
export const useMe = () => useContext(Ctx)!;
export const useCan = () => { const me = useMe(); return (p: string) => me.permissions.includes(p); };

type Item = readonly [string, string, typeof Home, string];
const D: Item = ['/admin', 'Dashboard', LayoutDashboard, 'dashboard:read'];
const CONTENT: Item[] = [
  ['/admin/homepage', 'Homepage', Home, 'settings:read'], ['/admin/pages', 'Pages', FileText, 'pages:read'],
  ['/admin/products', 'Products', Package, 'products:read'], ['/admin/industries', 'Industries', Factory, 'industries:read'],
  ['/admin/features', 'Features', ListChecks, 'features:read'], ['/admin/services', 'Services', Wrench, 'services:read'],
  ['/admin/testimonials', 'Testimonials', Star, 'testimonials:read'], ['/admin/clients', 'Client logos', Building2, 'clients:read'], ['/admin/navigation', 'Navigation', Navigation, 'navigation:read'],
];
const MEDIA: Item = ['/admin/media', 'Media', Img, 'media:read'];
const LEADS: Item = ['/admin/leads', 'Leads', Inbox, 'leads:read'];
const SYSTEM: Item[] = [
  ['/admin/users', 'Users', Users, 'users:read'], ['/admin/settings', 'Settings', Settings, 'settings:read'], ['/admin/audit', 'Audit log', ScrollText, 'audit:read'],
];

function Menu_({ label, items, path }: { label: string; items: Item[]; path: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  useEffect(() => setOpen(false), [path]);
  if (!items.length) return null;
  const active = items.some((i) => path.startsWith(i[0]));
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-signal/10 text-ink' : 'text-ink/70 hover:bg-ink/5'}`}>
        {label}<ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 min-w-52 rounded-lg border border-line bg-white p-1.5 shadow-pop">
          {items.map(([href, l, I]) => (
            <Link key={href} href={href} className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm ${path.startsWith(href) ? 'bg-signal/10 text-ink' : 'text-ink/75 hover:bg-ink/5'}`}><I size={15} />{l}</Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname(); const router = useRouter();
  useEffect(() => { get<Me>('/auth/me').then((r) => setMe(r.data)).catch(() => router.replace('/admin/login')); }, [router]);
  useEffect(() => setOpen(false), [path]);
  if (!me) return <div className="grid min-h-screen place-items-center text-mute">Loading…</div>;
  const can = (n: Item) => me.permissions.includes(n[3]);
  const single = (n: Item) => can(n) && (
    <Link key={n[0]} href={n[0]} className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${(n[0] === '/admin' ? path === '/admin' : path.startsWith(n[0])) ? 'bg-signal/10 text-ink' : 'text-ink/70 hover:bg-ink/5'}`}>{n[1]}</Link>
  );
  const logout = async () => { await post('/auth/logout'); router.replace('/admin/login'); };
  const all: Item[] = [D, ...CONTENT, MEDIA, LEADS, ...SYSTEM];
  return (
    <Ctx.Provider value={me}>
      <div className="min-h-screen bg-paper">
        <header className="sticky top-0 z-40 border-b border-line bg-white">
          <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 md:px-8">
            <Link href="/admin" aria-label="Admin home"><Brand suffix="Admin" size={32} /></Link>
            <nav aria-label="Admin" className="hidden flex-1 items-center gap-0.5 lg:flex">
              {single(D)}
              <Menu_ label="Content" items={CONTENT.filter(can)} path={path} />
              {single(MEDIA)}{single(LEADS)}
              <Menu_ label="System" items={SYSTEM.filter(can)} path={path} />
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right text-xs leading-tight sm:block"><div className="font-medium text-ink">{me.user.name}</div><div className="text-mute">{me.user.role}</div></div>
              <button onClick={logout} className="hidden items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm text-ink/80 transition-colors hover:bg-ink/5 active:scale-[0.98] lg:flex"><LogOut size={15} />Log out</button>
              <button className="rounded-md p-2 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
            </div>
          </div>
          {open && (
            <nav aria-label="Admin mobile" className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-white px-5 pb-6 pt-3 lg:hidden">
              {all.filter(can).map(([href, l, I]) => (
                <Link key={href} href={href} className={`flex items-center gap-3 rounded-md px-3 py-3 text-[15px] ${(href === '/admin' ? path === href : path.startsWith(href)) ? 'bg-signal/10 text-ink' : 'text-ink/75'}`}><I size={17} />{l}</Link>
              ))}
              <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-md px-3 py-3 text-[15px] text-ink/75"><LogOut size={17} />Log out</button>
            </nav>
          )}
        </header>
        <main className="mx-auto min-w-0 max-w-[1400px] animate-fade-in p-5 md:p-8">{children}</main>
      </div>
    </Ctx.Provider>
  );
}
