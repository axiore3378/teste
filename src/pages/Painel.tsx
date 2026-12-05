import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { business } from '../lib/business';
import { supabase } from '../lib/supabase';

/** Painel da área do negócio: quantos registros há em cada cadastro e o que está planejado. */
export default function Painel() {
  const [contagens, setContagens] = useState<Record<string, number | null>>({});
  useEffect(() => {
    const db = supabase;
    if (!db) return;
    void Promise.all(
      business.resources.map(async (r) => {
        const { count } = await db.from(r.table).select('id', { count: 'exact', head: true });
        return [r.table, count ?? null] as const;
      }),
    ).then((pares) => setContagens(Object.fromEntries(pares)));
  }, []);
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10" data-ab-id="painel">
      <h1 className="font-display text-2xl font-bold text-ink" data-ab-id="painel-titulo">
        {business.name}
      </h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {business.resources.map((r) => (
          <Link
            key={r.path}
            to={r.path}
            className="rounded-xl bg-white p-5 shadow-sm"
            data-ab-id="painel-cadastro"
          >
            <p className="text-sm text-ink/60">{r.title}</p>
            <p className="text-2xl font-semibold text-ink">{contagens[r.table] ?? '—'}</p>
          </Link>
        ))}
      </div>
      {business.planned.length > 0 && (
        <div
          className="rounded-xl bg-white p-5 text-sm text-ink/70 shadow-sm"
          data-ab-id="painel-planejados"
        >
          <p className="font-medium text-ink">
            Também escolhidos para este negócio (ainda em construção):
          </p>
          <ul className="mt-2 list-disc pl-5">
            {business.planned.map((p) => (
              <li key={p.id}>
                {p.name} — Planejado · Etapa {p.stage}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
