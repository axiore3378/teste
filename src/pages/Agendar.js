import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CalendarCheck, Clock, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business } from '../lib/business';
import { hhmm, overlaps, slotsFor } from '../lib/agenda';
import { loadCatalog } from '../lib/catalog';
import { track } from '../lib/metrics';
import { supabase } from '../lib/supabase';
const input = 'min-h-11 w-full rounded-xl border border-black/15 bg-white px-3.5 text-base text-ink shadow-sm transition-colors focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none';
const label = 'flex flex-col gap-1.5 text-sm font-medium text-ink';
const hoje = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/**
 * Pedido de horário: serviço, profissional, dia e horário livre. Horários já
 * confirmados não aparecem; a equipe confirma no painel (e o painel recusa conflito).
 */
export default function Agendar() {
    const [servicos, setServicos] = useState([]);
    const [profissionais, setProfissionais] = useState([]);
    const [ocupados, setOcupados] = useState([]);
    const [servico, setServico] = useState('');
    const [profissional, setProfissional] = useState('');
    const [dia, setDia] = useState(hoje());
    const [slot, setSlot] = useState(null);
    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [state, setState] = useState(null);
    useEffect(() => {
        void loadCatalog().then((s) => s.status === 'ok' && setServicos(s.itens));
        if (!supabase)
            return;
        void supabase
            .from('profissionais')
            .select('id, nome')
            .eq('ativo', true)
            .order('nome')
            .then(({ data }) => setProfissionais((data ?? [])));
    }, []);
    useEffect(() => {
        if (!supabase)
            return;
        void supabase
            .from('ocupados')
            .select('profissional_id, inicio, fim')
            .then(({ data }) => setOcupados((data ?? [])));
    }, [dia]);
    // Livre: com profissional escolhido, ele não pode estar ocupado; sem escolha,
    // basta um profissional livre (ou, sem profissionais cadastrados, nenhum ocupado).
    const ocupadoPor = (s, id) => ocupados.some((o) => o.profissional_id === id && overlaps(s, o));
    const livre = (s) => profissional
        ? !ocupadoPor(s, profissional)
        : profissionais.length > 0
            ? profissionais.some((p) => !ocupadoPor(s, p.id))
            : !ocupados.some((o) => overlaps(s, o));
    const livres = slotsFor(dia, business.agenda).filter((s) => s.inicio.getTime() > Date.now() && livre(s));
    const submit = async (e) => {
        e.preventDefault();
        if (!supabase || !slot || !servico || !nome.trim())
            return;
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
        if (error)
            return setState('erro');
        track('form_submit', 'agendamento');
        setState('ok');
    };
    if (state === 'ok')
        return (_jsxs("section", { className: "mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center", "data-ab-id": "agendar-ok", children: [_jsx("span", { className: "inline-flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700", children: _jsx(CalendarCheck, { "aria-hidden": "true", className: "size-8" }) }), _jsx("h1", { className: "font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl", children: "Pedido de hor\u00E1rio enviado" }), _jsx("p", { className: "text-lg text-muted", children: "Vamos confirmar com voc\u00EA em breve." }), _jsx(WhatsAppButton, { id: "agendar-ok-whatsapp" })] }));
    return (_jsxs("section", { className: "mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1fr_20rem] lg:px-8", "data-ab-id": "agendar", children: [_jsxs("div", { className: "flex flex-col gap-6", children: [_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("h1", { className: "font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl", "data-ab-id": "agendar-titulo", children: "Agendar hor\u00E1rio" }), _jsx("p", { className: "text-lg text-muted", "data-ab-id": "agendar-subtitulo", children: "Escolha o servi\u00E7o, o dia e um hor\u00E1rio livre. A gente confirma com voc\u00EA." })] }), _jsxs("form", { onSubmit: (e) => void submit(e), className: "flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-soft sm:p-8", children: [_jsxs("label", { className: label, children: ["Servi\u00E7o", _jsxs("select", { className: input, required: true, value: servico, onChange: (e) => setServico(e.target.value), children: [_jsx("option", { value: "", children: "Escolha" }), servicos.map((s) => (_jsx("option", { value: s.id, children: s.nome }, s.id)))] })] }), profissionais.length > 0 && (_jsxs("label", { className: label, children: ["Profissional", _jsxs("select", { className: input, value: profissional, onChange: (e) => setProfissional(e.target.value), children: [_jsx("option", { value: "", children: "Qualquer um" }), profissionais.map((p) => (_jsx("option", { value: p.id, children: p.nome }, p.id)))] })] })), _jsxs("label", { className: label, children: ["Dia", _jsx("input", { className: input, type: "date", min: hoje(), value: dia, onChange: (e) => {
                                            setDia(e.target.value);
                                            setSlot(null);
                                        } })] }), _jsxs("fieldset", { className: "flex flex-col gap-2", children: [_jsx("legend", { className: "mb-2 text-sm font-medium text-ink", children: "Hor\u00E1rio" }), livres.length === 0 ? (_jsx("p", { className: "rounded-xl bg-surface px-4 py-3 text-sm text-muted", children: "Nenhum hor\u00E1rio livre neste dia." })) : (_jsx("div", { className: "grid grid-cols-3 gap-2 sm:grid-cols-5", children: livres.map((s) => (_jsx("button", { type: "button", "aria-pressed": slot?.inicio.getTime() === s.inicio.getTime(), onClick: () => setSlot(s), className: `min-h-11 rounded-xl text-sm font-semibold tabular-nums ring-1 transition-colors ${slot?.inicio.getTime() === s.inicio.getTime() ? 'bg-brand text-brand-contrast ring-brand' : 'bg-white text-ink ring-line hover:ring-brand/50'}`, children: hhmm(s.inicio) }, s.inicio.toISOString()))) }))] }), _jsxs("label", { className: label, children: ["Seu nome", _jsx("input", { className: input, required: true, maxLength: 120, value: nome, onChange: (e) => setNome(e.target.value) })] }), _jsxs("label", { className: label, children: ["Telefone ou WhatsApp", _jsx("input", { className: input, type: "tel", maxLength: 30, value: telefone, onChange: (e) => setTelefone(e.target.value) })] }), state === 'erro' && (_jsx("p", { className: "rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700", role: "alert", children: "N\u00E3o foi poss\u00EDvel enviar agora. Tente de novo ou fale pelo WhatsApp." })), _jsx("button", { type: "submit", disabled: !slot || state === 'enviando', className: "min-h-12 rounded-xl bg-brand px-6 font-semibold text-brand-contrast shadow-brand transition hover:brightness-110 disabled:opacity-60 disabled:shadow-none", children: "Pedir hor\u00E1rio" })] })] }), _jsxs("aside", { className: "flex h-fit flex-col gap-4 rounded-card border border-line bg-white p-6 shadow-soft lg:sticky lg:top-24", "data-ab-id": "agendar-info", children: [_jsx("p", { className: "font-display text-lg font-semibold text-ink", children: "Antes de agendar" }), _jsxs("ul", { className: "flex flex-col gap-3 text-sm text-muted", children: [_jsxs("li", { className: "flex items-start gap-2", children: [_jsx(Clock, { "aria-hidden": "true", className: "mt-0.5 size-4 shrink-0 text-brand" }), "Atendimento das ", business.agenda.abre, " \u00E0s ", business.agenda.fecha, "."] }), business.contact.address && (_jsxs("li", { className: "flex items-start gap-2", children: [_jsx(MapPin, { "aria-hidden": "true", className: "mt-0.5 size-4 shrink-0 text-brand" }), business.contact.address] }))] }), _jsx(WhatsAppButton, { id: "agendar-whatsapp", label: "D\u00FAvidas? Chame no WhatsApp" })] })] }));
}
//# sourceMappingURL=Agendar.js.map