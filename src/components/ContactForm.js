import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { track } from '../lib/metrics';
import { supabase } from '../lib/supabase';
const input = 'w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none';
/**
 * Formulário que grava a mensagem no banco do negócio (tabela contatos). O
 * visitante só consegue enviar; quem lê é a equipe, em "Mensagens recebidas".
 */
export function ContactForm({ assunto, item, id, submitLabel = 'Enviar mensagem', }) {
    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [email, setEmail] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [state, setState] = useState(null);
    if (!supabase)
        return null;
    const submit = async (e) => {
        e.preventDefault();
        if (!supabase || !nome.trim() || !mensagem.trim())
            return;
        setState('enviando');
        const { error } = await supabase.from('contatos').insert({
            nome: nome.trim(),
            telefone: telefone.trim() || null,
            email: email.trim() || null,
            mensagem: mensagem.trim(),
            assunto,
            item: item?.trim() || null,
        });
        if (error)
            return setState('erro');
        track('form_submit', assunto);
        setState('ok');
        setNome('');
        setTelefone('');
        setEmail('');
        setMensagem('');
    };
    if (state === 'ok')
        return (_jsx("p", { className: "rounded-xl bg-white p-5 text-ink", role: "status", "data-ab-id": `${id}-enviado`, children: "Recebemos sua mensagem. Vamos responder em breve." }));
    return (_jsxs("form", { onSubmit: (e) => void submit(e), className: "flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm", "data-ab-id": id, children: [_jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Seu nome", _jsx("input", { className: input, required: true, maxLength: 120, value: nome, onChange: (e) => setNome(e.target.value) })] }), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Telefone ou WhatsApp", _jsx("input", { className: input, maxLength: 30, value: telefone, onChange: (e) => setTelefone(e.target.value) })] }), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["E-mail", _jsx("input", { className: input, type: "email", maxLength: 160, value: email, onChange: (e) => setEmail(e.target.value) })] }), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Mensagem", _jsx("textarea", { className: input, required: true, rows: 4, maxLength: 2000, value: mensagem, onChange: (e) => setMensagem(e.target.value) })] }), state === 'erro' && (_jsx("p", { className: "text-sm text-red-700", role: "alert", children: "N\u00E3o foi poss\u00EDvel enviar agora. Tente de novo ou fale pelo WhatsApp." })), _jsx("button", { type: "submit", disabled: state === 'enviando', className: "rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-60", children: state === 'enviando' ? 'Enviando…' : submitLabel })] }));
}
//# sourceMappingURL=ContactForm.js.map