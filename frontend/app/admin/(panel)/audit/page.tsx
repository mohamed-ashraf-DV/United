'use client';
import { useEffect, useState } from 'react';
import { get } from '@/lib/adminApi';
export default function Audit() {
  const [rows, setRows] = useState<any[]>([]); const [page, setPage] = useState(1); const [pages, setPages] = useState(1);
  useEffect(() => { get(`/audit-logs?page=${page}&limit=25`).then((r) => { setRows(r.data); setPages(r.meta.pages); }); }, [page]);
  return (<div><h1 className="font-display text-3xl tracking-tight">Audit log</h1>
    <div className="mt-5 overflow-x-auto rounded-lg border border-line shadow-card bg-white/60"><table className="w-full text-left text-sm"><thead className="border-b border-line bg-paper-2/70"><tr>{['When', 'User', 'Action', 'Entity', 'IP'].map((h) => <th key={h} className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-mute">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id} className="border-b border-line last:border-0"><td className="px-4 py-2 whitespace-nowrap">{new Date(r.createdAt).toLocaleString()}</td><td className="px-4">{r.user?.name ?? '-'}</td><td className="px-4">{r.action}</td><td className="px-4">{r.entityType} {r.entityId}</td><td className="px-4 font-mono text-xs">{r.ip}</td></tr>)}</tbody></table></div>
    <div className="mt-3 flex gap-2"><button className="btn-line !px-3 !py-1" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><button className="btn-line !px-3 !py-1" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></div></div>);
}
