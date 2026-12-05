import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ContactForm } from '../components/ContactForm';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business } from '../lib/business';
/** Contato: só mostra o que o negócio informou (nada inventado). */
export default function Contato() {
    const c = business.contact;
    const linhas = [
        { rotulo: 'Telefone', valor: c.phone, id: 'contato-telefone' },
        { rotulo: 'E-mail', valor: c.email, id: 'contato-email' },
        { rotulo: 'Endereço', valor: c.address, id: 'contato-endereco' },
        { rotulo: 'Horário', valor: c.hours, id: 'contato-horario' },
    ].filter((l) => l.valor.trim());
    return (_jsxs("section", { className: "mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12", "data-ab-id": "contato", children: [_jsx("h1", { className: "font-display text-3xl font-bold text-ink", "data-ab-id": "contato-titulo", children: "Fale com a gente" }), _jsx(WhatsAppButton, { id: "contato-whatsapp" }), linhas.length > 0 ? (_jsx("dl", { className: "grid gap-3 rounded-xl bg-white p-5 shadow-sm", "data-ab-id": "contato-dados", children: linhas.map((l) => (_jsxs("div", { "data-ab-id": l.id, children: [_jsx("dt", { className: "text-sm text-ink/60", children: l.rotulo }), _jsx("dd", { className: "text-ink", children: l.valor })] }, l.id))) })) : (!c.whatsapp && (_jsx("p", { className: "text-sm text-ink/60", "data-ab-id": "contato-vazio", children: "Os dados de contato aparecem aqui quando forem preenchidos na configura\u00E7\u00E3o do neg\u00F3cio." }))), _jsx(ContactForm, { assunto: "contato", id: "contato-form" })] }));
}
//# sourceMappingURL=Contato.js.map