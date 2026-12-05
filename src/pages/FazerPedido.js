import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { business } from '../lib/business';
import { useCart, priceOf } from '../lib/cart';
import { brl } from '../lib/catalog';
import { track } from '../lib/metrics';
import { supabase } from '../lib/supabase';
import { whatsappLink } from '../lib/whatsapp';
const input = 'w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none';
/** Monta o resumo do pedido para mandar pelo WhatsApp. */
function resumo(nome, linhas, total, entrega) {
    const itens = linhas
        .map((l) => `• ${l.q}x ${l.nome}${l.preco !== null ? ` (${brl(l.preco)})` : ''}`)
        .join('\n');
    return `Olá! Sou ${nome} e fiz um pedido pelo site:\n${itens}\nTotal: ${brl(total)}\n${entrega === 'entrega' ? 'Para entregar' : 'Vou retirar'}`;
}
/**
 * Meu pedido: o visitante revisa os itens e envia. O pedido vai para o banco do
 * negócio (o visitante só envia; quem vê é a equipe). O código do pedido é
 * criado aqui, para gravar os itens sem precisar ler o banco.
 */
export default function FazerPedido() {
    const cart = useCart();
    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [entrega, setEntrega] = useState('retirada');
    const [endereco, setEndereco] = useState('');
    const [observacao, setObservacao] = useState('');
    const [state, setState] = useState(null);
    const [enviado, setEnviado] = useState(null);
    const submit = async (e) => {
        e.preventDefault();
        if (!supabase || cart.lines.length === 0 || !nome.trim())
            return;
        setState('enviando');
        const id = crypto.randomUUID();
        const linhas = cart.lines.map((l) => ({
            nome: l.item.nome,
            q: l.quantidade,
            preco: priceOf(l.item),
        }));
        const p = await supabase.from('pedidos').insert({
            id,
            cliente_nome: nome.trim(),
            cliente_telefone: telefone.trim() || null,
            entrega,
            endereco: entrega === 'entrega' ? endereco.trim() || null : null,
            observacao: observacao.trim() || null,
            total: cart.total,
        });
        if (p.error)
            return setState('erro');
        const i = await supabase.from('pedido_itens').insert(cart.lines.map((l) => ({
            pedido_id: id,
            item_id: l.item.id,
            nome: l.item.nome,
            quantidade: l.quantidade,
            preco: priceOf(l.item),
        })));
        if (i.error)
            return setState('erro');
        track('form_submit', 'pedido');
        setEnviado(resumo(nome.trim(), linhas, cart.total, entrega));
        cart.clear();
        setState(null);
    };
    if (enviado) {
        const wa = whatsappLink(business.contact.whatsapp, enviado);
        return (_jsxs("section", { className: "mx-auto flex max-w-3xl flex-col gap-4 px-4 py-12", "data-ab-id": "pedido-enviado", children: [_jsx("h1", { className: "font-display text-3xl font-bold text-ink", children: "Pedido enviado" }), _jsx("p", { className: "text-ink/70", children: "Recebemos seu pedido. Vamos confirmar com voc\u00EA em breve." }), wa && (_jsx("a", { href: wa, target: "_blank", rel: "noreferrer", className: "w-fit rounded-lg bg-[#1f9d55] px-4 py-2 font-semibold text-white", children: "Enviar tamb\u00E9m pelo WhatsApp" }))] }));
    }
    return (_jsxs("section", { className: "mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12", "data-ab-id": "pedido", children: [_jsx("h1", { className: "font-display text-3xl font-bold text-ink", "data-ab-id": "pedido-titulo", children: "Meu pedido" }), cart.lines.length === 0 ? (_jsxs("p", { className: "text-ink/70", "data-ab-id": "pedido-vazio", children: ["Seu pedido est\u00E1 vazio.", ' ', _jsxs(Link, { to: "/catalogo", className: "text-brand underline", children: ["Ver ", business.catalog.title.toLowerCase()] })] })) : (_jsxs("form", { onSubmit: (e) => void submit(e), className: "flex flex-col gap-4", children: [_jsx("ul", { className: "flex flex-col divide-y divide-black/5 rounded-xl bg-white shadow-sm", children: cart.lines.map((l) => (_jsxs("li", { className: "flex flex-wrap items-center justify-between gap-3 p-4", children: [_jsx("span", { className: "font-medium text-ink", children: l.item.nome }), _jsxs("span", { className: "flex items-center gap-3", children: [_jsxs("label", { className: "text-sm text-ink/70", children: ["Quantidade", ' ', _jsx("input", { type: "number", min: 0, max: 999, className: "w-16 rounded border border-black/15 px-2 py-1", value: l.quantidade, onChange: (e) => cart.setQty(l.item.id, Number(e.target.value)), "aria-label": `Quantidade de ${l.item.nome}` })] }), priceOf(l.item) !== null && (_jsx("span", { className: "text-ink", children: brl(priceOf(l.item) * l.quantidade) }))] })] }, l.item.id))) }), _jsxs("p", { className: "text-right font-semibold text-ink", "data-ab-id": "pedido-total", children: ["Total: ", brl(cart.total)] }), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Seu nome", _jsx("input", { className: input, required: true, maxLength: 120, value: nome, onChange: (e) => setNome(e.target.value) })] }), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Telefone ou WhatsApp", _jsx("input", { className: input, type: "tel", maxLength: 30, value: telefone, onChange: (e) => setTelefone(e.target.value) })] }), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Como prefere receber", _jsxs("select", { className: input, value: entrega, onChange: (e) => setEntrega(e.target.value), children: [_jsx("option", { value: "retirada", children: "Vou retirar" }), _jsx("option", { value: "entrega", children: "Entregar no endere\u00E7o" })] })] }), entrega === 'entrega' && (_jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Endere\u00E7o", _jsx("input", { className: input, required: true, maxLength: 300, value: endereco, onChange: (e) => setEndereco(e.target.value) })] })), _jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: ["Observa\u00E7\u00E3o", _jsx("textarea", { className: input, rows: 2, maxLength: 1000, value: observacao, onChange: (e) => setObservacao(e.target.value) })] }), state === 'erro' && (_jsx("p", { className: "text-sm text-red-700", role: "alert", children: "N\u00E3o foi poss\u00EDvel enviar o pedido agora. Tente de novo ou fale pelo WhatsApp." })), _jsx("button", { type: "submit", disabled: state === 'enviando', className: "rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-60", children: state === 'enviando' ? 'Enviando…' : 'Enviar pedido' })] }))] }));
}
//# sourceMappingURL=FazerPedido.js.map