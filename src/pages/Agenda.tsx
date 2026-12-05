import { CalendarCheck, CalendarDays, Clock, Hourglass, UserRound } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { hhmm, overlaps } from '../lib/agenda';
import { ensureCliente } from '../lib/clientes';
import { formatPhone, phoneDigits } from '../lib/resources';
import { supabase } from '../lib/supabase';

interface Agendamento {
  id: string;
  servico: string;
  profissional_id: string | null;
  inicio: string;
  fim: string;
  cliente_nome: string;
  cliente_telefone: string | null;
  cliente_id: string | null;
  status: string;
}
interface Profissional {
  id: string;
  nome: string;
}
interface Ocupado {
  profissional_id: string;
  inicio: string;
  fim: string;
  agendamento_id: string | null;
}

/** Selo de cada situação: cor e texto juntos (nunca só a cor). */
const TONE: Record<string, string> = {
  solicitado: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  confirmado: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  cancelado: 'bg-red-50 text-red-700 ring-red-600/15',
  concluido: 'bg-black/5 text-ink/70 ring-black/10',
};

const STATUS: Record<string, string> = {
  solicitado: 'Pedido',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
  concluido: 'Concluído',
};

/** Agenda: pedidos de horário para confirmar; conflito com horário ocupado é recusado. */
export default function Agenda() {
  const [lista, setLista] = useState<Agendamento[] | null>(null);
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [escolha, setEscolha] = useState<Record<string, string>>({});
  const [erro, setErro] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const [a, p] = await Promise.all([
      supabase.from('agendamentos').select('*').order('inicio'),
      supabase.from('profissionais').select('id, nome').order('nome'),
    ]);
    if (a.error || p.error) return setErro((a.error ?? p.error)?.message ?? 'Erro ao carregar');
    setLista((a.data ?? []) as Agendamento[]);
    setProfissionais((p.data ?? []) as Profissional[]);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const run = async (fn: () => Promise<void>) => {
    setErro(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const confirmar = (a: Agendamento) =>
    run(async () => {
      if (!supabase) return;
      const prof = a.profissional_id ?? escolha[a.id] ?? '';
      if (!prof) throw new Error('Escolha o profissional antes de confirmar.');
      const o = await supabase
        .from('ocupados')
        .select('profissional_id, inicio, fim, agendamento_id')
        .eq('profissional_id', prof);
      if (o.error) throw new Error(o.error.message);
      if (((o.data ?? []) as Ocupado[]).some((x) => x.agendamento_id !== a.id && overlaps(x, a))) {
        throw new Error(
          'Horário já ocupado para este profissional. Escolha outro horário ou profissional.',
        );
      }
      const ins = await supabase
        .from('ocupados')
        .insert({ profissional_id: prof, inicio: a.inicio, fim: a.fim, agendamento_id: a.id });
      if (ins.error) throw new Error(ins.error.message);
      const up = await supabase
        .from('agendamentos')
        .update({ status: 'confirmado', profissional_id: prof })
        .eq('id', a.id);
      if (up.error) throw new Error(up.error.message);
    });

  const mudar = (a: Agendamento, status: 'cancelado' | 'concluido') =>
    run(async () => {
      if (!supabase) return;
      if (status === 'cancelado') {
        const del = await supabase.from('ocupados').delete().eq('agendamento_id', a.id);
        if (del.error) throw new Error(del.error.message);
      }
      const up = await supabase.from('agendamentos').update({ status }).eq('id', a.id);
      if (up.error) throw new Error(up.error.message);
    });

  const ligarCliente = (a: Agendamento) =>
    run(async () => {
      if (!supabase) return;
      const id = await ensureCliente(a.cliente_nome, a.cliente_telefone);
      const up = await supabase.from('agendamentos').update({ cliente_id: id }).eq('id', a.id);
      if (up.error) throw new Error(up.error.message);
    });

  const nomeProf = (id: string | null) => profissionais.find((p) => p.id === id)?.nome;

  const dias = new Map<string, Agendamento[]>();
  for (const a of lista ?? []) {
    const dia = new Date(a.inicio).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
    });
    dias.set(dia, [...(dias.get(dia) ?? []), a]);
  }
  const resumo = [
    {
      icon: Hourglass,
      rotulo: 'Para confirmar',
      valor: (lista ?? []).filter((a) => a.status === 'solicitado').length,
    },
    {
      icon: CalendarCheck,
      rotulo: 'Marcados',
      valor: (lista ?? []).filter((a) => a.status === 'confirmado').length,
    },
    { icon: CalendarDays, rotulo: 'No total', valor: (lista ?? []).length },
  ];
  const botao = 'inline-flex min-h-9 items-center rounded-lg px-3 font-medium transition-colors';

  return (
    <section
      className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      data-ab-id="agenda"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Agenda
        </h1>
        <p className="text-sm text-muted">
          Confirme os pedidos de horário. Horário já ocupado é recusado na hora.
        </p>
      </div>
      {lista !== null && lista.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3" data-ab-id="agenda-resumo">
          {resumo.map((r) => (
            <div
              key={r.rotulo}
              className="flex items-center gap-4 rounded-card border border-line bg-white p-5 shadow-soft"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <r.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-2xl font-bold text-ink tabular-nums">{r.valor}</span>
                <span className="text-sm text-muted">{r.rotulo}</span>
              </span>
            </div>
          ))}
        </div>
      )}
      {erro && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {erro}
        </p>
      )}
      {lista === null ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-card bg-black/5" />
          ))}
        </div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-black/15 bg-white px-6 py-14 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <CalendarDays aria-hidden="true" className="size-7" />
          </span>
          <p className="font-display text-lg font-semibold text-ink">Nenhum agendamento ainda.</p>
          <p className="max-w-sm text-sm text-muted">
            Os horários pedidos pelo site aparecem aqui para você confirmar.
          </p>
        </div>
      ) : (
        [...dias].map(([dia, itens]) => (
          <div key={dia} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">{dia}</h2>
            <ul className="flex flex-col gap-3">
              {itens.map((a) => {
                const inicio = new Date(a.inicio);
                return (
                  <li
                    key={a.id}
                    className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-soft sm:flex-row sm:items-center"
                    aria-label={`Agendamento de ${a.cliente_nome}`}
                  >
                    <span className="flex shrink-0 items-center gap-2 font-display text-xl font-semibold text-ink tabular-nums sm:w-24 sm:flex-col sm:items-start sm:gap-0">
                      <Clock aria-hidden="true" className="size-4 text-brand sm:hidden" />
                      {hhmm(inicio)}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        <span>{a.servico}</span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE[a.status] ?? TONE.concluido}`}
                        >
                          {STATUS[a.status] ?? a.status}
                        </span>
                      </p>
                      <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
                        <UserRound aria-hidden="true" className="size-4" />
                        {a.cliente_nome}
                        {a.cliente_telefone
                          ? ` · ${formatPhone(phoneDigits(a.cliente_telefone))}`
                          : ''}
                        {nomeProf(a.profissional_id) ? ` · com ${nomeProf(a.profissional_id)}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      {a.status === 'solicitado' && (
                        <>
                          {!a.profissional_id && profissionais.length > 0 && (
                            <select
                              className="min-h-9 rounded-lg border border-black/15 bg-white px-2"
                              aria-label={`Profissional para ${a.cliente_nome}`}
                              value={escolha[a.id] ?? ''}
                              onChange={(e) =>
                                setEscolha((x) => ({ ...x, [a.id]: e.target.value }))
                              }
                            >
                              <option value="">Profissional</option>
                              {profissionais.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.nome}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            type="button"
                            className={`${botao} bg-brand font-semibold text-brand-contrast hover:brightness-110`}
                            onClick={() => void confirmar(a)}
                          >
                            Confirmar
                          </button>
                        </>
                      )}
                      {a.status === 'confirmado' && (
                        <button
                          type="button"
                          className={`${botao} text-brand hover:bg-brand/10`}
                          onClick={() => void mudar(a, 'concluido')}
                        >
                          Marcar como concluído
                        </button>
                      )}
                      {(a.status === 'solicitado' || a.status === 'confirmado') && (
                        <button
                          type="button"
                          className={`${botao} text-ink/70 hover:bg-red-50 hover:text-red-700`}
                          onClick={() => void mudar(a, 'cancelado')}
                        >
                          Cancelar
                        </button>
                      )}
                      {a.cliente_id ? (
                        <span className="text-muted">No cadastro de clientes</span>
                      ) : (
                        <button
                          type="button"
                          className={`${botao} text-brand hover:bg-brand/10`}
                          onClick={() => void ligarCliente(a)}
                        >
                          Ligar ao cadastro de clientes
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
