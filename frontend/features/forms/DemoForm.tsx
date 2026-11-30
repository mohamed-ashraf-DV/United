'use client';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

function F({ name, label, type = 'text', required, autoComplete, errors }: { name: string; label: string; type?: string; required?: boolean; autoComplete?: string; errors: Record<string, string> }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}{required && ' *'}</span>
      <input name={name} type={type} required={required} autoComplete={autoComplete} className="field mt-1.5" aria-invalid={!!errors[name]} />
      {errors[name] && <span className="mt-1 block text-sm text-signal-dim">{errors[name]}</span>}
    </label>
  );
}

interface Opt { value: string; label: string }
export function DemoForm({ products, industries, defaultProduct, kind = 'demo' }: { products: Opt[]; industries: Opt[]; defaultProduct?: string; kind?: 'demo' | 'contact' }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending'); setErrors({}); setMsg('');
    const fd = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch('/api/v1/public/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fd, kind }) });
      const body = await res.json().catch(() => ({}));
      if (res.ok) { setState('done'); return; }
      if (body.code === 'VALIDATION_ERROR') setErrors(Object.fromEntries((body.errors ?? []).map((x: any) => [x.path, x.message])));
      setMsg(body.code === 'RATE_LIMITED' ? 'Too many requests. Please try again in a while.' : body.message ?? 'Something went wrong.');
      setState('error');
    } catch { setMsg('Network error. Please try again.'); setState('error'); }
  }

  if (state === 'done') return (
    <div role="status" className="rounded-lg border border-line shadow-card bg-white/50 p-8">
      <CheckCircle2 className="text-olive" />
      <h3 className="mt-4 font-display text-2xl">Thank you. We have your request.</h3>
      <p className="mt-2 text-ink/70">Someone from the team will contact you.</p>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2" noValidate={false}>
      <F errors={errors} name="name" label="Name" required autoComplete="name" />
      <F errors={errors} name="company" label="Company" autoComplete="organization" />
      <F errors={errors} name="email" label="Work email" type="email" required autoComplete="email" />
      <F errors={errors} name="phone" label="Phone" type="tel" autoComplete="tel" />
      <label className="block"><span className="eyebrow">Industry</span>
        <select name="industry" className="field mt-1.5" defaultValue=""><option value="">Select</option>{industries.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
      <label className="block"><span className="eyebrow">Interested product</span>
        <select name="product" className="field mt-1.5" defaultValue={defaultProduct ?? ''}><option value="">Select</option>{products.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
      <label className="block md:col-span-2"><span className="eyebrow">Message</span>
        <textarea name="message" rows={5} className="field mt-1.5" />
        {errors.message && <span className="mt-1 block text-sm text-signal-dim">{errors.message}</span>}</label>
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="md:col-span-2">
        <button className="btn-signal" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : kind === 'demo' ? 'Request a demo' : 'Send message'}</button>
        {msg && <p role="alert" className="mt-3 text-sm text-signal-dim">{msg}</p>}
      </div>
    </form>
  );
}
