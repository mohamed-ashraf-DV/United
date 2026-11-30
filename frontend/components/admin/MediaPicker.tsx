'use client';
import { useState } from 'react';
import { get, upload } from '@/lib/adminApi';
import { X } from 'lucide-react';

export interface MediaItem { id: number; url: string; filename: string; mimeType: string; altText?: string | null; size: number }

/** Pick or upload a file. `onPick` receives the media record. */
export function MediaPicker({ onPick, accept = 'image' }: { onPick: (m: MediaItem) => void; accept?: 'image' | 'video' | 'any' }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [err, setErr] = useState('');
  const load = async () => { const r = await get<MediaItem[]>('/media?limit=60'); setItems(r.data.filter((m) => accept === 'any' || (accept === 'image' ? m.mimeType.startsWith('image/') : m.mimeType.startsWith('video/')))); };
  return (
    <>
      <button type="button" className="btn-line !py-1.5 text-sm" onClick={() => { setOpen(true); load(); }}>Choose from library</button>
      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-auto bg-paper p-5">
            <div className="flex items-center justify-between"><h3 className="font-display text-xl">Media library</h3><button onClick={() => setOpen(false)} aria-label="Close"><X /></button></div>
            <label className="btn-ink mt-3 cursor-pointer !py-1.5 text-sm">Upload new
              <input type="file" hidden accept={accept === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : accept === 'video' ? 'video/mp4,video/webm' : undefined}
                onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const r = await upload('POST', '/media', f); onPick(r.data); setOpen(false); } catch (x: any) { setErr(x.message); } }} /></label>
            {err && <p className="mt-2 text-sm text-signal-dim">{err}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((m) => (
                <button key={m.id} type="button" onClick={() => { onPick(m); setOpen(false); }} className="border border-line p-1 text-left hover:border-ink">
                  {m.mimeType.startsWith('image/') ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt={m.altText ?? ''} className="aspect-square w-full object-cover" /> : <div className="grid aspect-square place-items-center bg-ink text-xs text-paper">{m.mimeType}</div>}
                  <div className="truncate px-1 py-1 text-xs">{m.filename}</div>
                </button>))}
              {!items.length && <p className="col-span-full text-sm text-mute">Nothing here yet.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
