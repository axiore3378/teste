import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { hasModule } from '../lib/business';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
/** Histórico de operações: quem fez e quando (movimentos, pedidos e agendamentos). */
export default function Historico() {
    const { session } = useAuth();
    const eu = session?.user.id ?? null;
    const [eventos, setEventos] = useState(null);
    const [erro, setErro] = useState(null);
    useEffect(() => {
        if (!supabase)
            return;
        const db = supabase;
        void (async () => {
            try {
                const out = [];
                const itens = await db.from('itens').select('id, nome');
                const nome = (id) => (itens.data ?? []).find((i) => i.id === id)
                    ?.nome ?? 'item';
                const m = await db
                    .from('movimentos')
                    .select('created_at, user_id, item_id, tipo, quantidade, motivo')
                    .order('created_at', { ascending: false })
                    .limit(200);
                if (m.error)
                    throw new Error(m.error.message);
                for (const x of (m.data ?? [])) {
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
                    for (const x of (p.data ?? [])) {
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
                    for (const x of (a.data ?? [])) {
                        out.push({
                            quando: x.created_at,
                            quem: x.user_id,
                            texto: `Agendamento de ${x.cliente_nome}: ${x.servico} (situação: ${x.status})`,
                        });
                    }
                }
                setEventos(out.sort((a, b) => b.quando.localeCompare(a.quando)));
            }
            catch (e) {
                setErro(e.message);
            }
        })();
    }, []);
    const quem = (id) => id === null ? 'Cliente pelo site' : id === eu ? 'Você' : 'Outra pessoa da equipe';
    return (_jsxs("section", { className: "mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10", "data-ab-id": "historico", children: [_jsx("h1", { className: "font-display text-2xl font-bold text-ink", children: "Hist\u00F3rico" }), erro && (_jsx("p", { className: "text-sm text-red-700", role: "alert", children: erro })), eventos === null ? (_jsx("p", { className: "text-sm text-ink/60", children: "Carregando\u2026" })) : eventos.length === 0 ? (_jsx("p", { className: "text-sm text-ink/60", children: "Nada registrado ainda." })) : (_jsx("ul", { className: "flex flex-col divide-y divide-black/5 rounded-xl bg-white shadow-sm", children: eventos.map((e, n) => (_jsxs("li", { className: "flex flex-wrap justify-between gap-2 px-4 py-2 text-sm", children: [_jsx("span", { className: "text-ink", children: e.texto }), _jsxs("span", { className: "text-ink/60", children: [quem(e.quem), " \u00B7", ' ', new Date(e.quando).toLocaleString('pt-BR', {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                })] })] }, n))) }))] }));
}
//# sourceMappingURL=Historico.js.map