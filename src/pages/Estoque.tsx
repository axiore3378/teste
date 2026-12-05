import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { saldos, type Movimento, type SaldoItem } from '../lib/estoque';
import { supabase } from '../lib/supabase';

/** Saldo de cada item, com alerta abaixo do mínimo. */
export default function Estoque() {
  const [linhas, setLinhas] = useState<SaldoItem[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    if (!supabase) return;
    void (async () => {
      const [i, m, n] = await Promise.all([
        supabase.from('itens').select('id, nome'),
        supabase.from('movimentos').select('item_id, tipo, quantidade'),
        supabase.from('estoque_minimo').select('item_id, minimo'),
      ]);
      if (i.error || m.error || n.error)
        return setErro((i.error ?? m.error ?? n.error)?.message ?? 'Erro');
      setLinhas(
        saldos(
          (i.data ?? []) as Array<{ id: string; nome: string }>,
          (m.data ?? []) as Movimento[],
          (n.data ?? []) as Array<{ item_id: string; minimo: number }>,
        ),
      );
    })();
  }, []);
  const alertas = linhas?.filter((l) => l.abaixo) ?? [];
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10" data-ab-id="estoque">
      <h1 className="font-display text-2xl font-bold text-ink">Estoque</h1>
      <p className="text-sm text-ink/70">
        Lance entradas e saídas em{' '}
        <Link to="/painel/movimentos" className="text-brand underline">
          Entradas e saídas
        </Link>
        . Pedido confirmado já baixa sozinho.
      </p>
      {erro && (
        <p className="text-sm text-red-700" role="alert">
          {erro}
        </p>
      )}
      {alertas.length > 0 && (
        <p className="rounded-lg bg-white p-3 text-sm font-medium text-red-700" role="status">
          {alertas.length} item(ns) abaixo do mínimo: {alertas.map((a) => a.nome).join(', ')}
        </p>
      )}
      {linhas === null ? (
        <p className="text-sm text-ink/60">Carregando…</p>
      ) : (
        <table className="w-full rounded-xl bg-white text-left text-sm shadow-sm">
          <thead className="text-ink/60">
            <tr>
              <th className="px-4 py-2 font-medium">Item</th>
              <th className="px-4 py-2 text-right font-medium">Saldo</th>
              <th className="px-4 py-2 text-right font-medium">Mínimo</th>
              <th className="px-4 py-2 font-medium">Situação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {linhas.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2">{l.nome}</td>
                <td className="px-4 py-2 text-right tabular-nums">{l.saldo}</td>
                <td className="px-4 py-2 text-right tabular-nums">{l.minimo}</td>
                <td
                  className={`px-4 py-2 ${l.abaixo ? 'font-medium text-red-700' : 'text-ink/60'}`}
                >
                  {l.abaixo ? 'Repor' : 'Ok'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
