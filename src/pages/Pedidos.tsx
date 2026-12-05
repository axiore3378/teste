import { useCallback, useEffect, useState } from 'react';
import { brl } from '../lib/catalog';
import { ensureCliente } from '../lib/clientes';
import { formatPhone, phoneDigits } from '../lib/resources';
import { supabase } from '../lib/supabase';
import { onPedidoStatus } from '../lib/operations';

interface Pedido {
  id: string;
  created_at: string;
  cliente_nome: string;
  cliente_telefone: string | null;
  cliente_id: string | null;
  entrega: string;
  endereco: string | null;
  observacao: string | null;
  status: string;
  total: number | string | null;
}
interface PedidoItem {
  pedido_id: string;
  item_id: string | null;
  nome: string;
  quantidade: number;
  preco: number | string | null;
}

export const STATUS = [
  { value: 'novo', label: 'Novo' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'entregue', label: 'Entregue' },
  { value: 'cancelado', label: 'Cancelado' },
];

/** Pedidos recebidos: itens, situação e ligação com o cadastro de clientes. */
export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [itens, setItens] = useState<PedidoItem[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const p = await supabase.from('pedidos').select('*').order('created_at', { ascending: false });
    const i = await supabase
      .from('pedido_itens')
      .select('pedido_id, item_id, nome, quantidade, preco');
    if (p.error || i.error) return setErro((p.error ?? i.error)?.message ?? 'Erro ao carregar');
    setPedidos((p.data ?? []) as Pedido[]);
    setItens((i.data ?? []) as PedidoItem[]);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const mudar = async (p: Pedido, status: string) => {
    if (!supabase) return;
    setErro(null);
    try {
      await onPedidoStatus(
        p,
        status,
        itens.filter((i) => i.pedido_id === p.id),
      );
      const { error } = await supabase.from('pedidos').update({ status }).eq('id', p.id);
      if (error) throw new Error(error.message);
      await load();
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const ligarCliente = async (p: Pedido) => {
    if (!supabase) return;
    setErro(null);
    try {
      const id = await ensureCliente(p.cliente_nome, p.cliente_telefone);
      const { error } = await supabase.from('pedidos').update({ cliente_id: id }).eq('id', p.id);
      if (error) throw new Error(error.message);
      await load();
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10" data-ab-id="pedidos">
      <h1 className="font-display text-2xl font-bold text-ink">Pedidos</h1>
      {erro && (
        <p className="rounded-lg bg-white p-3 text-sm text-red-700" role="alert">
          {erro}
        </p>
      )}
      {pedidos === null ? (
        <p className="text-sm text-ink/60">Carregando…</p>
      ) : pedidos.length === 0 ? (
        <p className="text-sm text-ink/60">Nenhum pedido ainda.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {pedidos.map((p) => (
            <li
              key={p.id}
              className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm"
              aria-label={`Pedido de ${p.cliente_nome}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">
                  {p.cliente_nome}
                  {p.cliente_telefone && (
                    <span className="ml-2 font-normal text-ink/60">
                      {formatPhone(phoneDigits(p.cliente_telefone))}
                    </span>
                  )}
                </p>
                <span className="text-sm text-ink/60">
                  {new Date(p.created_at).toLocaleString('pt-BR', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
              <ul className="text-sm text-ink/80">
                {itens
                  .filter((i) => i.pedido_id === p.id)
                  .map((i, n) => (
                    <li key={n}>
                      {i.quantidade}x {i.nome}
                      {i.preco !== null ? ` — ${brl(Number(i.preco))}` : ''}
                    </li>
                  ))}
              </ul>
              <p className="text-sm text-ink/70">
                {p.entrega === 'entrega'
                  ? `Entregar em: ${p.endereco ?? '—'}`
                  : 'Retirada no local'}
                {p.observacao ? ` · ${p.observacao}` : ''}
                {p.total !== null ? ` · Total ${brl(Number(p.total))}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <label>
                  Situação{' '}
                  <select
                    className="rounded border border-black/15 px-2 py-1"
                    value={p.status}
                    onChange={(e) => void mudar(p, e.target.value)}
                    aria-label={`Situação do pedido de ${p.cliente_nome}`}
                  >
                    {STATUS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                {p.cliente_id ? (
                  <span className="text-ink/60">No cadastro de clientes</span>
                ) : (
                  <button
                    type="button"
                    className="text-brand underline"
                    onClick={() => void ligarCliente(p)}
                  >
                    Ligar ao cadastro de clientes
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
