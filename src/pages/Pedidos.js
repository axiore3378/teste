import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { brl } from '../lib/catalog';
import { ensureCliente } from '../lib/clientes';
import { formatPhone, phoneDigits } from '../lib/resources';
import { supabase } from '../lib/supabase';
import { onPedidoStatus } from '../lib/operations';
export const STATUS = [
    { value: 'novo', label: 'Novo' },
    { value: 'confirmado', label: 'Confirmado' },
    { value: 'entregue', label: 'Entregue' },
    { value: 'cancelado', label: 'Cancelado' },
];
/** Pedidos recebidos: itens, situação e ligação com o cadastro de clientes. */
export default function Pedidos() {
    const [pedidos, setPedidos] = useState(null);
    const [itens, setItens] = useState([]);
    const [erro, setErro] = useState(null);
    const load = useCallback(async () => {
        if (!supabase)
            return;
        const p = await supabase.from('pedidos').select('*').order('created_at', { ascending: false });
        const i = await supabase
            .from('pedido_itens')
            .select('pedido_id, item_id, nome, quantidade, preco');
        if (p.error || i.error)
            return setErro((p.error ?? i.error)?.message ?? 'Erro ao carregar');
        setPedidos((p.data ?? []));
        setItens((i.data ?? []));
    }, []);
    useEffect(() => {
        void load();
    }, [load]);
    const mudar = async (p, status) => {
        if (!supabase)
            return;
        setErro(null);
        try {
            await onPedidoStatus(p, status, itens.filter((i) => i.pedido_id === p.id));
            const { error } = await supabase.from('pedidos').update({ status }).eq('id', p.id);
            if (error)
                throw new Error(error.message);
            await load();
        }
        catch (e) {
            setErro(e.message);
        }
    };
    const ligarCliente = async (p) => {
        if (!supabase)
            return;
        setErro(null);
        try {
            const id = await ensureCliente(p.cliente_nome, p.cliente_telefone);
            const { error } = await supabase.from('pedidos').update({ cliente_id: id }).eq('id', p.id);
            if (error)
                throw new Error(error.message);
            await load();
        }
        catch (e) {
            setErro(e.message);
        }
    };
    return (_jsxs("section", { className: "mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10", "data-ab-id": "pedidos", children: [_jsx("h1", { className: "font-display text-2xl font-bold text-ink", children: "Pedidos" }), erro && (_jsx("p", { className: "rounded-lg bg-white p-3 text-sm text-red-700", role: "alert", children: erro })), pedidos === null ? (_jsx("p", { className: "text-sm text-ink/60", children: "Carregando\u2026" })) : pedidos.length === 0 ? (_jsx("p", { className: "text-sm text-ink/60", children: "Nenhum pedido ainda." })) : (_jsx("ul", { className: "flex flex-col gap-3", children: pedidos.map((p) => (_jsxs("li", { className: "flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm", "aria-label": `Pedido de ${p.cliente_nome}`, children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs("p", { className: "font-semibold text-ink", children: [p.cliente_nome, p.cliente_telefone && (_jsx("span", { className: "ml-2 font-normal text-ink/60", children: formatPhone(phoneDigits(p.cliente_telefone)) }))] }), _jsx("span", { className: "text-sm text-ink/60", children: new Date(p.created_at).toLocaleString('pt-BR', {
                                        dateStyle: 'short',
                                        timeStyle: 'short',
                                    }) })] }), _jsx("ul", { className: "text-sm text-ink/80", children: itens
                                .filter((i) => i.pedido_id === p.id)
                                .map((i, n) => (_jsxs("li", { children: [i.quantidade, "x ", i.nome, i.preco !== null ? ` — ${brl(Number(i.preco))}` : ''] }, n))) }), _jsxs("p", { className: "text-sm text-ink/70", children: [p.entrega === 'entrega'
                                    ? `Entregar em: ${p.endereco ?? '—'}`
                                    : 'Retirada no local', p.observacao ? ` · ${p.observacao}` : '', p.total !== null ? ` · Total ${brl(Number(p.total))}` : ''] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3 text-sm", children: [_jsxs("label", { children: ["Situa\u00E7\u00E3o", ' ', _jsx("select", { className: "rounded border border-black/15 px-2 py-1", value: p.status, onChange: (e) => void mudar(p, e.target.value), "aria-label": `Situação do pedido de ${p.cliente_nome}`, children: STATUS.map((s) => (_jsx("option", { value: s.value, children: s.label }, s.value))) })] }), p.cliente_id ? (_jsx("span", { className: "text-ink/60", children: "No cadastro de clientes" })) : (_jsx("button", { type: "button", className: "text-brand underline", onClick: () => void ligarCliente(p), children: "Ligar ao cadastro de clientes" }))] })] }, p.id))) }))] }));
}
//# sourceMappingURL=Pedidos.js.map