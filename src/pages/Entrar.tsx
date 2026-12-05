import { LoaderCircle, Lock, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { app } from '../app';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

/** Entrar ou criar conta (Supabase Auth do projeto do cliente). */
export default function Entrar() {
  const { session } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState<'entrar' | 'cadastro'>('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ tone: 'erro' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (session)
    return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />;
  if (!supabase) {
    return (
      <main className="mx-auto max-w-md px-4 py-16" data-ab-id="entrar">
        <p className="rounded-card border border-amber-200 bg-amber-50 px-5 py-4 text-amber-800">
          Este sistema ainda não está ligado a um banco. Conecte o seu Supabase e gere o .env do
          site.
        </p>
      </main>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage(null);
    const { data, error } =
      mode === 'entrar'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) return setMessage({ tone: 'erro', text: error.message });
    if (mode === 'cadastro' && !data.session) {
      setMessage({
        tone: 'ok',
        text: 'Conta criada. Confirme o e-mail que o Supabase enviou e entre.',
      });
    }
  };

  const field =
    'w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-ink shadow-sm transition-colors focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none';

  return (
    <main className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.1fr_1fr]" data-ab-id="entrar">
      <div
        className="relative isolate hidden overflow-hidden bg-brand p-12 text-brand-contrast lg:flex lg:flex-col lg:justify-between"
        data-ab-id="entrar-lado"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-br from-brand via-brand to-accent/50"
        />
        <div
          aria-hidden="true"
          className="absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-accent/30 blur-3xl"
        />
        <p className="font-display text-2xl font-bold tracking-tight">{app.name}</p>
        <div className="flex max-w-md flex-col gap-4">
          <p className="font-display text-4xl leading-tight font-semibold tracking-tight">
            Tudo do seu dia a dia, organizado num lugar só.
          </p>
          <p className="flex items-center gap-2 text-sm opacity-85">
            <ShieldCheck aria-hidden="true" className="size-5" />
            Acesso protegido: cada conta vê só os próprios dados.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="flex w-full max-w-md flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Lock aria-hidden="true" className="size-6" />
            </span>
            <h1
              className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              data-ab-id="entrar-titulo"
            >
              {mode === 'entrar' ? `Entrar no ${app.name}` : 'Criar conta'}
            </h1>
            <p className="text-sm text-muted">
              {mode === 'entrar'
                ? 'Use o e-mail e a senha da sua conta.'
                : 'Leva menos de um minuto. Use um e-mail que você acessa.'}
            </p>
          </div>
          <form
            onSubmit={submit}
            className="flex flex-col gap-4 rounded-card border border-line bg-white p-6 shadow-soft sm:p-8"
          >
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              E-mail
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={field}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              Senha
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
              />
            </label>
            {message && (
              <p
                role={message.tone === 'erro' ? 'alert' : 'status'}
                className={`rounded-xl px-3.5 py-2.5 text-sm ${message.tone === 'erro' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}
              >
                {message.text}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 font-semibold text-brand-contrast shadow-brand transition hover:brightness-110 disabled:opacity-60"
            >
              {busy && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {mode === 'entrar' ? 'Entrar' : 'Criar conta'}
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === 'entrar' ? 'cadastro' : 'entrar')}
              className="min-h-10 rounded-xl text-sm font-medium text-brand hover:bg-brand/5"
            >
              {mode === 'entrar' ? 'Não tenho conta' : 'Já tenho conta'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
