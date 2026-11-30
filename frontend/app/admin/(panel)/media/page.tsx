'use client';
import { useCallback, useEffect, useState } from 'react';
import { get, patch, del, upload } from '@/lib/adminApi';
import { useCan } from '@/components/admin/AdminShell';
import { MediaItem } from '@/components/admin/MediaPicker';

export default function Media() {
  const can = useCan();
  const [items, setItems] = useState<(MediaItem & { width?: number; height?: number })[]>([]); const [err, setErr] = useState(''); const [sel, setSel] = useState<any>(null); const [alt, setAlt] = useState('');
  const load = useCallback(() => get('/media?limit=60').then((r) => setItems(r.data)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const wrap = async (fn: () => Promise<unknown>) => { setErr(''); try { await fn(); await load(); } catch (e: any) { setErr(e.message); } };
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl tracking-tight">Media library</h1>
        {can('media:write') && <label className="btn-ink cursor-pointer !py-2">Upload<input type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf" onChange={(e) => { const f = e.target.files?.[0]; if (f) wrap(() => upload('POST', '/media', f)); e.target.value = ''; }} /></label>}</div>
      {err && <p role="alert" className="mt-3 text-sm text-signal-dim">{err}</p>}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        {items.map((m) => (
          <button key={m.id} onClick={() => { setSel(m); setAlt(m.altText ?? ''); }} className="rounded-lg border border-line shadow-card bg-white/60 p-1 text-left hover:border-ink">
            {m.mimeType.startsWith('image/') ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt={m.altText ?? ''} loading="lazy" className="aspect-square w-full object-cover" /> : <div className="grid aspect-square place-items-center bg-ink text-xs text-paper">{m.mimeType}</div>}
            <div className="truncate px-1 pt-1 text-xs">{m.filename}</div></button>))}
      </div>
      {sel && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" onClick={() => setSel(null)}>
          <div className="w-full max-w-md bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-xl">{sel.filename}</h2>
            <dl className="mt-3 grid grid-cols-2 gap-1 text-sm text-mute"><dt>Type</dt><dd>{sel.mimeType}</dd><dt>Size</dt><dd>{(sel.size / 1024).toFixed(0)} KB</dd><dt>Dimensions</dt><dd>{sel.width ? `${sel.width} x ${sel.height}` : '-'}</dd><dt>URL</dt><dd className="break-all">{sel.url}</dd></dl>
            <label className="mt-4 block"><span className="eyebrow">Alt text</span><input className="field mt-1.5" value={alt} onChange={(e) => setAlt(e.target.value)} disabled={!can('media:write')} /></label>
            <div className="mt-5 flex flex-wrap gap-2">
              {can('media:write') && <button className="btn-signal !py-2" onClick={() => wrap(async () => { await patch(`/media/${sel.id}`, { altText: alt }); setSel(null); })}>Save alt text</button>}
              {can('media:write') && <label className="btn-line cursor-pointer !py-2">Replace file<input type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) wrap(async () => { await upload('PUT', `/media/${sel.id}/file`, f); setSel(null); }); }} /></label>}
              {can('media:delete') && <button className="btn-line !py-2" onClick={() => { if (confirm('Delete this file?')) wrap(async () => { await del(`/media/${sel.id}`); setSel(null); }); }}>Delete</button>}
            </div>
          </div>
        </div>)}
    </div>
  );
}
