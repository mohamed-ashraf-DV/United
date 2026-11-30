'use client';
import { useEffect, useState } from 'react';
import { get, put } from '@/lib/adminApi';
import { useCan } from './AdminShell';

/** Edits one setting as validated JSON. Used for blocks without a dedicated form. */
export function SettingJson({ keyName, title, hint }: { keyName: string; title: string; hint?: string }) {
  const can = useCan(); const [text, setText] = useState(''); const [msg, setMsg] = useState('');
  useEffect(() => { get(`/settings/${keyName}`).then((r) => setText(JSON.stringify(r.data.value, null, 2))).catch(() => setText('null')); }, [keyName]);
  async function save() {
    let value: unknown; try { value = JSON.parse(text); } catch { setMsg('Not valid JSON'); return; }
    try { await put(`/settings/${keyName}`, { value, group: 'public' }); setMsg('Saved'); } catch (e: any) { setMsg(e.message); }
  }
  return (
    <details className="border border-line bg-white/60">
      <summary className="cursor-pointer px-4 py-3 font-display text-lg">{title}</summary>
      <div className="px-4 pb-4">{hint && <p className="mb-2 text-sm text-mute">{hint}</p>}
        <textarea className="field font-mono text-xs" rows={10} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} disabled={!can('settings:write')} />
        {can('settings:write') && <div className="mt-2 flex items-center gap-3"><button className="btn-ink !py-1.5 text-sm" onClick={save}>Save</button><span className="text-sm text-mute">{msg}</span></div>}</div>
    </details>
  );
}
