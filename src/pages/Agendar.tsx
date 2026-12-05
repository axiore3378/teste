import { CalendarCheck, Clock, MapPin } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business } from '../lib/business';
import { hhmm, overlaps, slotsFor, type Slot } from '../lib/agenda';
import { loadCatalog, type Item } from '../lib/catalog';
import { track } from '../lib/metrics';
import { supabase } from '../lib/supabase';

const input =
  'min-h-11 w-full rounded-xl border border-black/15 bg-white px-3.5 text-base text-ink shadow-sm transition-colors focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none';
const label = 'flex flex-col gap-1.5 text-sm font-medium text-ink';

interface Profissional {
  id: string;
  nome: string;
}
interface Ocupado {
  profissional_id: string;
  inicio: string;
  fim: string;
}

const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Pedido de horário: serviço, profissional, dia e horário livre. Horários já
 * confirmados não aparecem; a equipe confirma no painel (e o painel recusa conflito).
 */
export default function Agendar() {
  const [servicos, setServicos] = useState<Item[]>([]);
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [ocupados, setOcupados] = useState<Ocupado[]>([]);
  const [servico, setServico] = useState('');
  const [profissional, setProfissional] = useState('');
  const [dia, setDia] = useState(hoje());
  const [slot, setSlot] = useState<Slot | null>(null);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [state, setState] = useState<'enviando' | 'erro' | 'ok' | null>(null);

  useEffect(() => {
    void loadCatalog().then((s) => s.status === 'ok' && setServicos(s.itens));
    if (!supabase) return;
    void supabase
      .from('profissionais')
      .select('id, nome')
      .eq('ativo', true)
      .order('nome')
      .then(({ data }) => setProfissionais((data ?? []) as Profissional[]));
  }, []);
  useEffect(() => {
    if (!supabase) return;
    void supabase
      .from('ocupados')
      .select('profissional_id, inicio, fim')
      .then(({ data }) => setOcupados((data ?? []) as Ocupado[]));
  }, [dia]);

  // Livre: com profissional escolhido, ele não pode estar ocupado; sem escolha,
  // basta um profissional livre (ou, sem profissionais cadastrados, nenhum ocupado).
  const ocupadoPor = (s: Slot, id: string) =>
    ocupados.some((o) => o.profissional_id === id && overlaps(s, o));
  const livre = (s: Slot) =>
    profissional
      ? !ocupadoPor(s, profissional)
      : profissionais.length > 0
        ? profissionais.some((p) => !ocupadoPor(s, p.id))
        : !ocupados.some((o) => overlaps(s, o));
  const livres = slotsFor(dia, business.agenda).filter(
    (s) => s.inicio.getTime() > Date.now() && livre(s),
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !slot || !servico || !nome.trim()) return;
    setState('enviando');
    const item = servicos.find((s) => s.id === servico);
    const { error } = await supabase.from('agendamentos').insert({
      servico: item?.nome ?? 'Serviço',
      item_id: servico,
      profissional_id: profissional || null,
      inicio: slot.inicio.toISOString(),
      fim: slot.fim.toISOString(),
      cliente_nome: nome.trim(),
      cliente_telefone: telefone.trim() || null,
    });
    if (error) return setState('erro');
    track('form_submit', 'agendamento');
    setState('ok');
  };

  if (state === 'ok')
    return (
      <section
        className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center"
        data-ab-id="agendar-ok"
      >
        <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <CalendarCheck aria-hidden="true" className="size-8" />
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Pedido de horário enviado
        </h1>
        <p className="text-lg text-muted">Vamos confirmar com você em breve.</p>
        <WhatsAppButton id="agendar-ok-whatsapp" />
      </section>
    );

  return (
    <section
      className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1fr_20rem] lg:px-8"
      data-ab-id="agendar"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1
            className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl"
            data-ab-id="agendar-titulo"
          >
            Agendar horário
          </h1>
          <p className="text-lg text-muted" data-ab-id="agendar-subtitulo">
            Escolha o serviço, o dia e um horário livre. A gente confirma com você.
          </p>
        </div>
        <form
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-soft sm:p-8"
        >
          <label className={label}>
            Serviço
            <select
              className={input}
              required
              value={servico}
              onChange={(e) => setServico(e.target.value)}
            >
              <option value="">Escolha</option>
              {servicos.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          </label>
          {profissionais.length > 0 && (
            <label className={label}>
              Profissional
              <select
                className={input}
                value={profissional}
                onChange={(e) => setProfissional(e.target.value)}
              >
                <option value="">Qualquer um</option>
                {profissionais.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className={label}>
            Dia
            <input
              className={input}
              type="date"
              min={hoje()}
              value={dia}
              onChange={(e) => {
                setDia(e.target.value);
                setSlot(null);
              }}
            />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-ink">Horário</legend>
            {livres.length === 0 ? (
              <p className="rounded-xl bg-surface px-4 py-3 text-sm text-muted">
                Nenhum horário livre neste dia.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {livres.map((s) => (
                  <button
                    key={s.inicio.toISOString()}
                    type="button"
                    aria-pressed={slot?.inicio.getTime() === s.inicio.getTime()}
                    onClick={() => setSlot(s)}
                    className={`min-h-11 rounded-xl text-sm font-semibold tabular-nums ring-1 transition-colors ${slot?.inicio.getTime() === s.inicio.getTime() ? 'bg-brand text-brand-contrast ring-brand' : 'bg-white text-ink ring-line hover:ring-brand/50'}`}
                  >
                    {hhmm(s.inicio)}
                  </button>
                ))}
              </div>
            )}
          </fieldset>
          <label className={label}>
            Seu nome
            <input
              className={input}
              required
              maxLength={120}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </label>
          <label className={label}>
            Telefone ou WhatsApp
            <input
              className={input}
              type="tel"
              maxLength={30}
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </label>
          {state === 'erro' && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.
            </p>
          )}
          <button
            type="submit"
            disabled={!slot || state === 'enviando'}
            className="min-h-12 rounded-xl bg-brand px-6 font-semibold text-brand-contrast shadow-brand transition hover:brightness-110 disabled:opacity-60 disabled:shadow-none"
          >
            Pedir horário
          </button>
        </form>
      </div>
      <aside
        className="flex h-fit flex-col gap-4 rounded-card border border-line bg-white p-6 shadow-soft lg:sticky lg:top-24"
        data-ab-id="agendar-info"
      >
        <p className="font-display text-lg font-semibold text-ink">Antes de agendar</p>
        <ul className="flex flex-col gap-3 text-sm text-muted">
          <li className="flex items-start gap-2">
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
            Atendimento das {business.agenda.abre} às {business.agenda.fecha}.
          </li>
          {business.contact.address && (
            <li className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
              {business.contact.address}
            </li>
          )}
        </ul>
        <WhatsAppButton id="agendar-whatsapp" label="Dúvidas? Chame no WhatsApp" />
      </aside>
    </section>
  );
}
