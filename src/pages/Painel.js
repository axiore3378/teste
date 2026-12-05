import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { business } from '../lib/business';
import { supabase } from '../lib/supabase';
/** Painel da área do negócio: quantos registros há em cada cadastro e o que está planejado. */
export default function Painel() {
    const [contagens, setContagens] = useState({});
    useEffect(() => {
        const db = supabase;
        if (!db)
            return;
        void Promise.all(business.resources.map(async (r) => {
            const { count } = await db.from(r.table).select('id', { count: 'exact', head: true });
            return [r.table, count ?? null];
        })).then((pares) => setContagens(Object.fromEntries(pares)));
    }, []);
    return (_jsxs("section", { className: "mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10", "data-ab-id": "painel", children: [_jsx("h1", { className: "font-display text-2xl font-bold text-ink", "data-ab-id": "painel-titulo", children: business.name }), _jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: business.resources.map((r) => (_jsxs(Link, { to: r.path, className: "rounded-xl bg-white p-5 shadow-sm", "data-ab-id": "painel-cadastro", children: [_jsx("p", { className: "text-sm text-ink/60", children: r.title }), _jsx("p", { className: "text-2xl font-semibold text-ink", children: contagens[r.table] ?? '—' })] }, r.path))) }), business.planned.length > 0 && (_jsxs("div", { className: "rounded-xl bg-white p-5 text-sm text-ink/70 shadow-sm", "data-ab-id": "painel-planejados", children: [_jsx("p", { className: "font-medium text-ink", children: "Tamb\u00E9m escolhidos para este neg\u00F3cio (ainda em constru\u00E7\u00E3o):" }), _jsx("ul", { className: "mt-2 list-disc pl-5", children: business.planned.map((p) => (_jsxs("li", { children: [p.name, " \u2014 Planejado \u00B7 Etapa ", p.stage] }, p.id))) })] }))] }));
}
//# sourceMappingURL=Painel.js.map