import { useEffect, useState } from 'react';
import { hasModule } from '../lib/business';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

interface Evento {
  quando: string;
  quem: string | null;
  texto: string;
}

/** Histórico de operações: quem fez e quando (movimentos, pedidos e agendamentos). */
export default function Historico() {
  const { session } = useAuth();
  const eu = session?.user.id ?? null;
  const [eventos, setEventos] = useState<Evento[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const db = supabase;
    void (async () => {
      try {
        const out: Evento[] = [];
        const itens = await db.from('itens').select('id, nome');
        const nome = (id: string) =>
          ((itens.data ?? []) as Array<{ id: string; nome: string }>).find((i) => i.id === id)
            ?.nome ?? 'item';
        const m = await db
          .from('movimentos')
          .select('created_at, user_id, item_id, tipo, quantidade, motivo')
          .order('created_at', { ascending: false })
          .limit(200);
        if (m.error) throw new Error(m.error.message);
        for (const x of (m.data ?? []) as Array<{
          created_at: string;
          user_id: string | null;
          item_id: string;
          tipo: string;
          quantidade: number;
          motivo: string | null;
        }>) {
          out.push({
            quando: x.created_at,
            quem: x.user_id,
            texto: `${x.tipo === 'entrada' ? 'Entrada' : 'Saída'} de ${x.quantidade} ${nome(x.item_id)}${x.motivo ? ` (${x.motivo})` : ''}`,
          });
        }
        if (hasModule('pedidos')) {
          const p = await db
            .from('pedidos')
            .select('created_at, user_id, cliente_nome, status')
            .order('created_at', { ascending: false })
            .limit(200);
          for (const x of (p.data ?? []) as Array<{
            created_at: string;
            user_id: string | null;
            cliente_nome: string;
            status: string;
          }>) {
            out.push({
              quando: x.created_at,
              quem: x.user_id,
              texto: `Pedido de ${x.cliente_nome} (situação: ${x.status})`,
            });
          }
        }
        if (hasModule('agendamentos')) {
          const a = await db
            .from('agendamentos')
            .select('created_at, user_id, cliente_nome, servico, status')
            .order('created_at', { ascending: false })
            .limit(200);
          for (const x of (a.data ?? []) as Array<{
            created_at: string;
            user_id: string | null;
            cliente_nome: string;
            servico: string;
            status: string;
          }>) {
            out.push({
              quando: x.created_at,
              quem: x.user_id,
              texto: `Agendamento de ${x.cliente_nome}: ${x.servico} (situação: ${x.status})`,
            });
          }
        }
        setEventos(out.sort((a, b) => b.quando.localeCompare(a.quando)));
      } catch (e) {
        setErro((e as Error).message);
      }
    })();
  }, []);

  const quem = (id: string | null) =>
    id === null ? 'Cliente pelo site' : id === eu ? 'Você' : 'Outra pessoa da equipe';

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10" data-ab-id="historico">
      <h1 className="font-display text-2xl font-bold text-ink">Histórico</h1>
      {erro && (
        <p className="text-sm text-red-700" role="alert">
          {erro}
        </p>
      )}
      {eventos === null ? (
        <p className="text-sm text-ink/60">Carregando…</p>
      ) : eventos.length === 0 ? (
        <p className="text-sm text-ink/60">Nada registrado ainda.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-black/5 rounded-xl bg-white shadow-sm">
          {eventos.map((e, n) => (
            <li key={n} className="flex flex-wrap justify-between gap-2 px-4 py-2 text-sm">
              <span className="text-ink">{e.texto}</span>
              <span className="text-ink/60">
                {quem(e.quem)} ·{' '}
                {new Date(e.quando).toLocaleString('pt-BR', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
