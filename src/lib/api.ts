import { SUPABASE_ANON, SUPABASE_URL } from './config';

const H = { apikey: SUPABASE_ANON, Authorization: 'Bearer ' + SUPABASE_ANON, 'Content-Type': 'application/json' };

export async function rpc<T = any>(fn: string, body: Record<string, any>): Promise<T> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('rpc ' + r.status);
  return (await r.json()) as T;
}

export async function sb<T = any>(path: string): Promise<T> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: H });
  if (!r.ok) throw new Error('sb ' + r.status);
  return (await r.json()) as T;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
