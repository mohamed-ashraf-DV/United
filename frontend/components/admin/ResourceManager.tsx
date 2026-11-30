'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { get, post, patch, del, ApiError } from '@/lib/adminApi';
import { RichText } from './RichText';
import { MediaPicker } from './MediaPicker';
import { useCan } from './AdminShell';

export type Field =
  | { name: string; label: string; type: 'text' | 'textarea' | 'number' | 'checkbox' | 'password' | 'email'; required?: boolean; hint?: string; createOnly?: boolean; updateOnly?: boolean }
  | { name: string; label: string; type: 'select'; options: string[]; required?: boolean }
  | { name: string; label: string; type: 'richtext' }
  | { name: string; label: string; type: 'media' }
  | { name: string; label: string; type: 'multi'; source: string; labelKey: string };

export interface ResourceConfig {
  path: string; permission: string; title: string; singular: string;
  columns: { key: string; label: string; render?: (row: any) => React.ReactNode }[];
  fields: Field[]; seo?: boolean; slugFrom?: string;
  toForm?: (row: any) => Record<string, any>; toBody?: (form: Record<string, any>, isNew: boolean) => Record<string, any>;
}

export function ResourceManager({ cfg }: { cfg: ResourceConfig }) {
  const can = useCan();
  const [rows, setRows] = useState<any[]>([]); const [meta, setMeta] = useState<any>({ page: 1, pages: 1, total: 0 });
  const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ id?: number; form: Record<string, any> } | null>(null);
  const [err, setErr] = useState(''); const [fields, setFields] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const [lists, setLists] = useState<Record<string, any[]>>({});

  const load = useCallback(async () => {
    const r = await get(`${cfg.path}?page=${page}&limit=15${q ? `&q=${encodeURIComponent(q)}` : ''}`);
    setRows(r.data); setMeta(r.meta);
  }, [cfg.path, page, q]);
  useEffect(() => { const t = setTimeout(() => { load().catch((e) => setErr(e.message)); }, 200); return () => clearTimeout(t); }, [load]);
  useEffect(() => { cfg.fields.forEach((f) => { if (f.type === 'multi') get(`/${f.source}?limit=100`).then((r) => setLists((l) => ({ ...l, [f.source]: r.data }))); }); }, [cfg.fields]);

  const canWrite = can(`${cfg.permission}:write`), canDel = can(`${cfg.permission}:delete`);
  const blank = () => Object.fromEntries(cfg.fields.map((f) => [f.name, f.type === 'checkbox' ? (f.name === 'visible' || f.name === 'isActive') : f.type === 'multi' ? [] : f.type === 'number' ? 0 : f.type === 'select' ? f.options[0] : '']));
  const openEdit = (row?: any) => { setErr(''); setFields({}); setEditing(row ? { id: row.id, form: { ...(cfg.toForm ? cfg.toForm(row) : row) } } : { form: blank() }); };

  async function save() {
    if (!editing) return; setBusy(true); setErr(''); setFields({});
    const isNew = !editing.id;
    let body: Record<string, any> = {};
    for (const f of cfg.fields) {
      if (('createOnly' in f && f.createOnly && !isNew) || ('updateOnly' in f && f.updateOnly && isNew)) continue;
      let v = editing.form[f.name];
      if (f.type === 'password' && !v) continue;
      if (f.type === 'number') v = Number(v) || 0;
      if (f.type === 'media') v = v ? Number(v) : null;
      if ((f.type === 'text' || f.type === 'textarea') && v === '' && !('required' in f && f.required)) v = isNew ? undefined : null;
      if (v !== undefined) body[f.name] = v;
    }
    if (cfg.seo && editing.form.seo) body.seo = editing.form.seo;
    if (cfg.toBody) body = cfg.toBody({ ...editing.form, ...body }, isNew);
    try {
      if (editing.id) await patch(`${cfg.path}/${editing.id}`, body); else await post(cfg.path, body);
      setEditing(null); await load();
    } catch (e) { if (e instanceof ApiError) { setErr(e.message); setFields(e.fields); } else setErr('Network error'); }
    setBusy(false);
  }
  async function remove(row: any) {
    if (!window.confirm(`Delete this ${cfg.singular}? This cannot be undone.`)) return;
    try { await del(`${cfg.path}/${row.id}`); await load(); } catch (e: any) { setErr(e.message); }
  }
  const set = (k: string, v: any) => setEditing((e) => e && { ...e, form: { ...e.form, [k]: v } });
  const setSeo = (k: string, v: any) => setEditing((e) => e && { ...e, form: { ...e.form, seo: { ...(e.form.seo ?? {}), [k]: v } } });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl tracking-tight">{cfg.title}</h1>
        {canWrite && <button className="btn-ink !py-2" onClick={() => openEdit()}><Plus size={16} />New {cfg.singular}</button>}
      </div>
      <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search" aria-label="Search" className="field mt-5 max-w-xs" />
      {err && !editing && <p role="alert" className="mt-3 text-sm text-signal-dim">{err}</p>}
      <div className="mt-4 overflow-x-auto rounded-lg border border-line shadow-card bg-white/60">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper-2/70"><tr>{cfg.columns.map((c) => <th key={c.key} className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-mute">{c.label}</th>)}<th className="w-24" /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                {cfg.columns.map((c) => <td key={c.key} className="px-4 py-2.5">{c.render ? c.render(r) : String(r[c.key] ?? '')}</td>)}
                <td className="px-2 text-right whitespace-nowrap">
                  {canWrite && <button aria-label="Edit" className="p-2 hover:text-signal" onClick={() => openEdit(r)}><Pencil size={15} /></button>}
                  {canDel && <button aria-label="Delete" className="p-2 hover:text-signal" onClick={() => remove(r)}><Trash2 size={15} /></button>}
                </td>
              </tr>))}
            {!rows.length && <tr><td className="px-4 py-8 text-center text-mute" colSpan={cfg.columns.length + 1}>Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-mute">
        <span>{meta.total} total</span>
        <div className="flex items-center gap-2"><button className="btn-line !px-3 !py-1" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><span>{meta.page} / {Math.max(1, meta.pages)}</span><button className="btn-line !px-3 !py-1" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next</button></div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-ink/50" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-paper p-6">
            <div className="flex items-center justify-between"><h2 className="font-display text-2xl">{editing.id ? 'Edit' : 'New'} {cfg.singular}</h2><button onClick={() => setEditing(null)} aria-label="Close"><X /></button></div>
            <div className="mt-6 grid gap-5">
              {cfg.fields.map((f) => {
                if (('createOnly' in f && f.createOnly && editing.id) || ('updateOnly' in f && f.updateOnly && !editing.id)) return null;
                const v = editing.form[f.name]; const e = fields[f.name];
                return (
                  <div key={f.name}>
                    {f.type === 'checkbox' ? (
                      <label className="flex items-center gap-2"><input type="checkbox" checked={!!v} onChange={(x) => set(f.name, x.target.checked)} /><span>{f.label}</span></label>
                    ) : (
                      <label className="block"><span className="eyebrow">{f.label}{'required' in f && f.required && ' *'}</span>
                        {f.type === 'textarea' && <textarea className="field mt-1.5" rows={4} value={v ?? ''} onChange={(x) => set(f.name, x.target.value)} />}
                        {f.type === 'richtext' && <div className="mt-1.5"><RichText value={v ?? ''} onChange={(h) => set(f.name, h)} /></div>}
                        {f.type === 'select' && <select className="field mt-1.5" value={v} onChange={(x) => set(f.name, x.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>}
                        {f.type === 'media' && (
                          <div className="mt-1.5 flex items-center gap-3">
                            {v ? <span className="text-sm">Media #{v}</span> : <span className="text-sm text-mute">None</span>}
                            <MediaPicker onPick={(m) => set(f.name, m.id)} />{v ? <button type="button" className="text-sm underline" onClick={() => set(f.name, null)}>Remove</button> : null}
                          </div>)}
                        {f.type === 'multi' && (
                          <div className="mt-1.5 max-h-40 overflow-y-auto rounded-lg border border-line shadow-card bg-white/60 p-2">
                            {(lists[f.source] ?? []).map((o) => (
                              <label key={o.id} className="flex items-center gap-2 py-0.5 text-sm"><input type="checkbox" checked={(v ?? []).includes(o.id)} onChange={(x) => set(f.name, x.target.checked ? [...(v ?? []), o.id] : (v ?? []).filter((i: number) => i !== o.id))} />{o[f.labelKey]}</label>))}
                          </div>)}
                        {['text', 'number', 'password', 'email'].includes(f.type) && <input className="field mt-1.5" type={f.type} value={v ?? ''} autoComplete={f.type === 'password' ? 'new-password' : undefined}
                          onChange={(x) => { set(f.name, x.target.value); if (f.name === cfg.slugFrom && !editing.id) { /* noop */ } if (cfg.slugFrom && f.name === cfg.slugFrom && !editing.id && !editing.form.__slugTouched) set('slug', x.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')); }} />}
                      </label>)}
                    {'hint' in f && f.hint && <p className="mt-1 text-xs text-mute">{f.hint}</p>}
                    {e && <p className="mt-1 text-sm text-signal-dim">{e}</p>}
                  </div>);
              })}
              {cfg.seo && (
                <fieldset className="rounded-lg border border-line shadow-card p-4"><legend className="eyebrow px-1">SEO</legend>
                  <label className="block"><span className="eyebrow">Meta title</span><input className="field mt-1.5" value={editing.form.seo?.title ?? ''} onChange={(x) => setSeo('title', x.target.value)} /></label>
                  <label className="mt-3 block"><span className="eyebrow">Meta description</span><textarea className="field mt-1.5" rows={2} value={editing.form.seo?.description ?? ''} onChange={(x) => setSeo('description', x.target.value)} /></label>
                  <div className="mt-3 flex items-center gap-3"><span className="eyebrow">OG image</span>{editing.form.seo?.ogImageId ? <span className="text-sm">Media #{editing.form.seo.ogImageId}</span> : null}<MediaPicker onPick={(m) => setSeo('ogImageId', m.id)} /></div>
                  <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!editing.form.seo?.noindex} onChange={(x) => setSeo('noindex', x.target.checked)} />Hide from search engines</label>
                </fieldset>)}
            </div>
            {err && <p role="alert" className="mt-4 text-sm text-signal-dim">{err}</p>}
            <div className="mt-6 flex gap-3"><button className="btn-signal" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button className="btn-line" onClick={() => setEditing(null)}>Cancel</button></div>
          </div>
        </div>)}
    </div>
  );
}
