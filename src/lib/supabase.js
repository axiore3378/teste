import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
/** Guarda a sessão no navegador; se o navegador não deixar (ex.: prévia), fica só na memória. */
const memory = new Map();
const storage = {
    getItem(k) {
        try {
            return window.localStorage.getItem(k);
        }
        catch {
            return memory.get(k) ?? null;
        }
    },
    setItem(k, v) {
        try {
            window.localStorage.setItem(k, v);
        }
        catch {
            memory.set(k, v);
        }
    },
    removeItem(k) {
        try {
            window.localStorage.removeItem(k);
        }
        catch {
            memory.delete(k);
        }
    },
};
/** null quando o .env ainda não foi gerado (conecte o Supabase e use "Gerar .env do site"). */
export const supabase = url && key ? createClient(url, key, { auth: { storage, persistSession: true } }) : null;
//# sourceMappingURL=supabase.js.map