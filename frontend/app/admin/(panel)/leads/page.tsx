'use client';
import { useCallback, useEffect, useState } from 'react';
import { get, patch } from '@/lib/adminApi';
import { useCan } from '@/components/admin/AdminShell';

const STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'];
export default function Leads() {
  const can = useCan();
  const [rows, setRows] = useState<any[]>([]); const [status, setStatus] = useState(''); const [page, setPage] = useState(1); const [meta, setMeta] = useState<any>({ pages: 1, total: 0 }); const [open, setOpen] = useState<any>(null); const [err, setErr] = useState('');
  const load = useCallback(() => get(`/leads?page=${page}&limit=15${status ? `&status=${status}` : ''}`).then((r) => { setRows(r.data); setMeta(r.meta); }).catch((e) => setErr(e.message)), [page, status]);
  useEffect(() => { load(); }, [load]);
  const setSt = async (id: number, s: string) => { try { await patch(`/leads/${id}`, { status: s }); load(); } catch (e: any) { setErr(e.message); } };
  return (
    <div>
      <h1 className="font-display text-3xl tracking-tight">Leads</h1>
      <div className="mt-5 flex gap-2">{['', ...STATUSES].map((s) => <button key={s} onClick={() => { setStatus(s); setPage(1); }} className={`border px-3 py-1 text-sm ${status === s ? 'border-ink bg-ink text-paper' : 'border-line'}`}>{s || 'All'}</button>)}</div>
      {err && <p role="alert" className="mt-3 text-sm text-signal-dim">{err}</p>}
      <div className="mt-4 overflow-x-auto rounded-lg border border-line shadow-card bg-white/60">
        <table className="w-full text-left text-sm"><thead className="border-b border-line bg-paper-2/70"><tr>{['Name', 'Company', 'Email', 'Phone', 'Product', 'Date', 'Status'].map((h) => <th key={h} className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-mute">{h}</th>)}</tr></thead>
          <tbody>{rows.map((l) => (
            <tr key={l.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-paper-2/50" onClick={() => setOpen(l)}>
              <td className="px-4 py-2.5">{l.submission?.name}</td><td className="px-4">{l.submission?.company}</td><td className="px-4">{l.submission?.email}</td><td className="px-4">{l.submission?.phone}</td><td className="px-4">{l.submission?.product}</td>
              <td className="px-4 whitespace-nowrap">{new Date(l.createdAt).toLocaleDateString()}</td>
              <td className="px-4" onClick={(e) => e.stopPropagation()}>{can('leads:write') ? <select aria-label="Status" className="rounded-lg border border-line shadow-card bg-white px-2 py-1" value={l.status} onChange={(e) => setSt(l.id, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select> : l.status}</td>
            </tr>))}{!rows.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-mute">No leads.</td></tr>}</tbody></table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-mute"><span>{meta.total} total</span><div className="flex gap-2"><button className="btn-line !px-3 !py-1" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><button className="btn-line !px-3 !py-1" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next</button></div></div>
      {open && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" onClick={() => setOpen(null)}><div className="w-full max-w-lg bg-paper p-6" onClick={(e) => e.stopPropagation()}><h2 className="font-display text-2xl">{open.submission?.name}</h2><p className="text-sm text-mute">{open.submission?.company} · {open.submission?.email} · {open.submission?.phone}</p><p className="mt-4 whitespace-pre-wrap">{open.submission?.message || 'No message.'}</p><button className="btn-line mt-6" onClick={() => setOpen(null)}>Close</button></div></div>}
    </div>
  );
}
