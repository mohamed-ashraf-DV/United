'use client';
import { useEffect, useState } from 'react';
import { get, put } from '@/lib/adminApi';
import { useCan } from '@/components/admin/AdminShell';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { SettingJson } from '@/components/admin/SettingEditor';

export default function Homepage() {
  const can = useCan(); const [c, setC] = useState<any>(null); const [msg, setMsg] = useState('');
  useEffect(() => { get('/settings/cinematic_hero').then((r) => setC(r.data.value)); }, []);
  if (!c) return <p className="text-mute">Loading…</p>;
  const set = (k: string, v: any) => setC((x: any) => ({ ...x, [k]: v }));
  const cta = (k: 'primaryCta' | 'secondaryCta', f: 'label' | 'url', v: string) => setC((x: any) => ({ ...x, [k]: { ...x[k], [f]: v } }));
  const pb = (k: string, v: boolean) => setC((x: any) => ({ ...x, playback: { ...x.playback, [k]: v } }));
  const dis = !can('settings:write');
  const T = ({ label, k, area }: { label: string; k: string; area?: boolean }) => (
    <label className="block"><span className="eyebrow">{label}</span>{area ? <textarea disabled={dis} className="field mt-1.5" rows={3} value={c[k] ?? ''} onChange={(e) => set(k, e.target.value)} /> : <input disabled={dis} className="field mt-1.5" value={c[k] ?? ''} onChange={(e) => set(k, e.target.value)} />}</label>);
  async function save() { try { await put('/settings/cinematic_hero', { value: c, group: 'public' }); setMsg('Saved. The site updates within a minute.'); } catch (e: any) { setMsg(e.message); } }
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Homepage and hero</h1>
      <section className="mt-6 rounded-lg border border-line shadow-card bg-white/60 p-5">
        <h2 className="font-display text-xl">Hero section</h2>
        <div className="mt-4 grid gap-4">
          {T({ label: "Headline", k: "headline" })}{T({ label: "Description", k: "description", area: true })}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block"><span className="eyebrow">Primary CTA label</span><input disabled={dis} className="field mt-1.5" value={c.primaryCta?.label ?? ''} onChange={(e) => cta('primaryCta', 'label', e.target.value)} /></label>
            <label className="block"><span className="eyebrow">Primary CTA link</span><input disabled={dis} className="field mt-1.5" value={c.primaryCta?.url ?? ''} onChange={(e) => cta('primaryCta', 'url', e.target.value)} /></label>
            <label className="block"><span className="eyebrow">Secondary CTA label</span><input disabled={dis} className="field mt-1.5" value={c.secondaryCta?.label ?? ''} onChange={(e) => cta('secondaryCta', 'label', e.target.value)} /></label>
            <label className="block"><span className="eyebrow">Secondary CTA link</span><input disabled={dis} className="field mt-1.5" value={c.secondaryCta?.url ?? ''} onChange={(e) => cta('secondaryCta', 'url', e.target.value)} /></label>
          </div>
          {T({ label: "Video (MP4) URL", k: "videoUrl" })}
          <div className="flex items-center gap-3 text-sm"><span className="text-mute">Upload an MP4:</span><MediaPicker accept="video" onPick={(m) => set('videoUrl', m.url)} /></div>
          {T({ label: "Video (WebM) URL, optional", k: "videoWebmUrl" })}{T({ label: "Mobile video URL, optional", k: "mobileVideoUrl" })}
          <label className="flex items-center gap-2 text-sm"><input disabled={dis} type="checkbox" checked={c.videoEnabled !== false} onChange={(e) => set('videoEnabled', e.target.checked)} />Play background video (turn off to show the still image only)</label>
          {T({ label: "Poster image URL (shown while the video loads)", k: "posterUrl" })}
          <div className="flex items-center gap-3 text-sm"><span className="text-mute">Upload a poster:</span><MediaPicker onPick={(m) => set('posterUrl', m.url)} /></div>
          {T({ label: "Fallback image URL (used if the video fails)", k: "fallbackImageUrl" })}
          <div className="flex items-center gap-3 text-sm"><span className="text-mute">Upload a fallback image:</span><MediaPicker onPick={(m) => set('fallbackImageUrl', m.url)} /></div>
          <label className="block"><span className="eyebrow">Overlay darkness ({Math.round((c.overlayOpacity ?? 0.45) * 100)}%)</span><input disabled={dis} type="range" min={0} max={0.85} step={0.05} value={c.overlayOpacity ?? 0.45} onChange={(e) => set('overlayOpacity', Number(e.target.value))} className="mt-2 w-full" /></label>
          <div className="flex flex-wrap gap-5 text-sm">
            {(['autoplay', 'loop', 'muted'] as const).map((k) => <label key={k} className="flex items-center gap-2"><input disabled={dis} type="checkbox" checked={!!c.playback?.[k]} onChange={(e) => pb(k, e.target.checked)} />{k}</label>)}
            <label className="flex items-center gap-2"><input disabled={dis} type="checkbox" checked={!!c.showTelemetry} onChange={(e) => set('showTelemetry', e.target.checked)} />Show GPS overlay</label>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {T({ label: "Vehicle ID shown", k: "vehicleId" })}
            <label className="block"><span className="eyebrow">GPS marker X (%)</span><input disabled={dis} type="number" className="field mt-1.5" value={c.markerX ?? 50} onChange={(e) => set('markerX', Number(e.target.value))} /></label>
            <label className="block"><span className="eyebrow">GPS marker Y (%)</span><input disabled={dis} type="number" className="field mt-1.5" value={c.markerY ?? 59} onChange={(e) => set('markerY', Number(e.target.value))} /></label>
          </div>
          <p className="text-xs text-mute">Marker X/Y place the GPS dot over the vehicle in your footage. After uploading new footage, adjust them until the dot sits on the vehicle.</p>
        </div>
        {!dis && <div className="mt-5 flex items-center gap-3"><button className="btn-signal" onClick={save}>Save hero</button><span className="text-sm text-mute">{msg}</span></div>}
      </section>
      <div className="mt-6 space-y-3">
        <SettingJson keyName="home.hero" title="Intro statement" hint="eyebrow, headline, description" />
        <SettingJson keyName="home.stats" title="Statistics" hint="List of { value, suffix, label }. Use format: year for years." />
        <SettingJson keyName="home.cta" title="Closing call to action" />
        <SettingJson keyName="footer" title="Footer" />
        <SettingJson keyName="presence" title="Regions" />
      </div>
    </div>
  );
}
