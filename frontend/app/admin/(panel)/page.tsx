'use client';
import { useEffect, useState } from 'react';
import { get } from '@/lib/adminApi';

export default function Dashboard() {
  const [d, setD] = useState<any>(null); const [err, setErr] = useState('');
  useEffect(() => { get('/dashboard/summary').then((r) => setD(r.data)).catch((e) => setErr(e.message)); }, []);
  if (err) return <p className="text-signal-dim">{err}</p>;
  if (!d) return <p className="text-mute">Loading…</p>;
  const t = d.totals;
  const cards = [['Total leads', t.leads], ['Contact requests', t.contactRequests], ['Products', t.products], ['Industries', t.industries], ['Pages', t.pages], ['Published pages', t.publishedPages]];
  return (
    <div>
      <h1 className="font-display text-3xl tracking-tight">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-px rounded-lg border border-line shadow-card bg-line md:grid-cols-6">{cards.map(([l, v]) => <div key={l as string} className="bg-paper p-4"><div className="font-display text-3xl tabular-nums">{v}</div><div className="eyebrow">{l}</div></div>)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line shadow-card bg-white/60 p-5"><h2 className="font-display text-xl">Conversion overview</h2>
          <p className="mt-1 text-sm text-mute">{d.conversion.leadsLast30Days} leads in the last 30 days. {d.conversion.qualifiedRate}% qualified or closed.</p>
          <div className="mt-4 space-y-2">{Object.entries(d.conversion.byStatus).map(([s, n]) => (
            <div key={s} className="flex items-center gap-3 text-sm"><span className="w-24 font-mono text-xs">{s}</span><div className="h-2 flex-1 bg-paper-2"><div className="h-2 bg-signal" style={{ width: `${t.leads ? ((n as number) / t.leads) * 100 : 0}%` }} /></div><span className="w-6 text-right tabular-nums">{n as number}</span></div>))}</div></section>
        <section className="rounded-lg border border-line shadow-card bg-white/60 p-5"><h2 className="font-display text-xl">Traffic</h2><p className="mt-2 text-sm text-mute">{d.traffic.note}</p></section>
        <section className="rounded-lg border border-line shadow-card bg-white/60 p-5"><h2 className="font-display text-xl">Recent submissions</h2>
          <ul className="mt-3 divide-y divide-line">{d.recentLeads.map((l: any) => <li key={l.id} className="flex justify-between py-2 text-sm"><span>{l.submission?.name} <span className="text-mute">{l.submission?.company}</span></span><span className="font-mono text-xs">{l.status}</span></li>)}{!d.recentLeads.length && <li className="py-2 text-sm text-mute">None yet.</li>}</ul></section>
        <section className="rounded-lg border border-line shadow-card bg-white/60 p-5"><h2 className="font-display text-xl">Recent activity</h2>
          <ul className="mt-3 divide-y divide-line">{d.recentActivity.map((a: any) => <li key={a.id} className="py-2 text-sm">{a.user?.name ?? 'System'} <span className="text-mute">{a.action} {a.entityType} {a.entityId ?? ''}</span></li>)}</ul></section>
      </div>
    </div>
  );
}
