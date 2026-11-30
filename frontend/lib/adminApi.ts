'use client';
export class ApiError extends Error { constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}) { super(message); } }

const csrf = () => document.cookie.split('; ').find((c) => c.startsWith('uts_csrf='))?.split('=')[1] ?? '';

async function raw(method: string, path: string, body?: unknown, form?: FormData) {
  const headers: Record<string, string> = {};
  if (method !== 'GET') headers['X-CSRF-Token'] = csrf();
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(`/api/v1${path}`, { method, headers, credentials: 'same-origin', body: form ?? (body !== undefined ? JSON.stringify(body) : undefined) });
}

export async function call<T = any>(method: string, path: string, body?: unknown, form?: FormData): Promise<{ data: T; meta?: any }> {
  let res = await raw(method, path, body, form);
  if (res.status === 401 && !path.startsWith('/auth/')) {
    const r = await raw('POST', '/auth/refresh');
    if (r.ok) res = await raw(method, path, body, form);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fields = Object.fromEntries(((json.errors ?? []) as { path: string; message: string }[]).map((e) => [e.path, e.message]));
    throw new ApiError(res.status, json.code ?? 'ERROR', json.message ?? 'Request failed', fields);
  }
  return json;
}
export const get = <T = any>(p: string) => call<T>('GET', p);
export const post = <T = any>(p: string, b?: unknown) => call<T>('POST', p, b ?? {});
export const patch = <T = any>(p: string, b: unknown) => call<T>('PATCH', p, b);
export const put = <T = any>(p: string, b: unknown) => call<T>('PUT', p, b);
export const del = <T = any>(p: string) => call<T>('DELETE', p);
export const upload = <T = any>(method: 'POST' | 'PUT', p: string, file: File, alt?: string) => {
  const f = new FormData(); f.append('file', file); if (alt) f.append('altText', alt);
  return call<T>(method, p, undefined, f);
};
