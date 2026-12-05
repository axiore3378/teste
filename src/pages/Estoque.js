import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { saldos } from '../lib/estoque';
import { supabase } from '../lib/supabase';
/** Saldo de cada item, com alerta abaixo do mínimo. */
export default function Estoque() {
    const [linhas, setLinhas] = useState(null);
    const [erro, setErro] = useState(null);
    useEffect(() => {
        if (!supabase)
            return;
        void (async () => {
            const [i, m, n] = await Promise.all([
                supabase.from('itens').select('id, nome'),
                supabase.from('movimentos').select('item_id, tipo, quantidade'),
                supabase.from('estoque_minimo').select('item_id, minimo'),
            ]);
            if (i.error || m.error || n.error)
                return setErro((i.error ?? m.error ?? n.error)?.message ?? 'Erro');
            setLinhas(saldos((i.data ?? []), (m.data ?? []), (n.data ?? [])));
        })();
    }, []);
    const alertas = linhas?.filter((l) => l.abaixo) ?? [];
    return (_jsxs("section", { className: "mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10", "data-ab-id": "estoque", children: [_jsx("h1", { className: "font-display text-2xl font-bold text-ink", children: "Estoque" }), _jsxs("p", { className: "text-sm text-ink/70", children: ["Lance entradas e sa\u00EDdas em", ' ', _jsx(Link, { to: "/painel/movimentos", className: "text-brand underline", children: "Entradas e sa\u00EDdas" }), ". Pedido confirmado j\u00E1 baixa sozinho."] }), erro && (_jsx("p", { className: "text-sm text-red-700", role: "alert", children: erro })), alertas.length > 0 && (_jsxs("p", { className: "rounded-lg bg-white p-3 text-sm font-medium text-red-700", role: "status", children: [alertas.length, " item(ns) abaixo do m\u00EDnimo: ", alertas.map((a) => a.nome).join(', ')] })), linhas === null ? (_jsx("p", { className: "text-sm text-ink/60", children: "Carregando\u2026" })) : (_jsxs("table", { className: "w-full rounded-xl bg-white text-left text-sm shadow-sm", children: [_jsx("thead", { className: "text-ink/60", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2 font-medium", children: "Item" }), _jsx("th", { className: "px-4 py-2 text-right font-medium", children: "Saldo" }), _jsx("th", { className: "px-4 py-2 text-right font-medium", children: "M\u00EDnimo" }), _jsx("th", { className: "px-4 py-2 font-medium", children: "Situa\u00E7\u00E3o" })] }) }), _jsx("tbody", { className: "divide-y divide-black/5", children: linhas.map((l) => (_jsxs("tr", { children: [_jsx("td", { className: "px-4 py-2", children: l.nome }), _jsx("td", { className: "px-4 py-2 text-right tabular-nums", children: l.saldo }), _jsx("td", { className: "px-4 py-2 text-right tabular-nums", children: l.minimo }), _jsx("td", { className: `px-4 py-2 ${l.abaixo ? 'font-medium text-red-700' : 'text-ink/60'}`, children: l.abaixo ? 'Repor' : 'Ok' })] }, l.id))) })] }))] }));
}
//# sourceMappingURL=Estoque.js.map