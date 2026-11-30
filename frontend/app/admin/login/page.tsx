'use client';
import { Brand } from '@/components/Brand';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { post, ApiError } from '@/lib/adminApi';

export default function Login() {
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const router = useRouter();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    try { await post('/auth/login', { email: f.get('email'), password: f.get('password') }); router.replace('/admin'); }
    catch (x) { setErr(x instanceof ApiError ? (x.code === 'ACCOUNT_LOCKED' ? 'Too many attempts. Try again in 15 minutes.' : x.message) : 'Network error'); }
    setBusy(false);
  }
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-5">
      <form onSubmit={submit} className="w-full max-w-sm bg-paper p-8">
        <Brand suffix="Admin" size={40} />
        <label className="mt-8 block"><span className="eyebrow">Email</span><input name="email" type="email" required autoComplete="username" className="field mt-1.5" /></label>
        <label className="mt-4 block"><span className="eyebrow">Password</span><input name="password" type="password" required autoComplete="current-password" className="field mt-1.5" /></label>
        {err && <p role="alert" className="mt-4 text-sm text-signal-dim">{err}</p>}
        <button className="btn-ink mt-6 w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
