import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** Guarda a sessão no navegador; se o navegador não deixar (ex.: prévia), fica só na memória. */
const memory = new Map<string, string>();
const storage = {
  getItem(k: string) {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return memory.get(k) ?? null;
    }
  },
  setItem(k: string, v: string) {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      memory.set(k, v);
    }
  },
  removeItem(k: string) {
    try {
      window.localStorage.removeItem(k);
    } catch {
      memory.delete(k);
    }
  },
};

/** null quando o .env ainda não foi gerado (conecte o Supabase e use "Gerar .env do site"). */
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { storage, persistSession: true } }) : null;
