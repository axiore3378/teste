import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Estados do catálogo que não são a lista: sem banco ligado, carregando, erro. */
export function CatalogNotice({ state }) {
    if (state.status === 'sem-banco')
        return (_jsx("p", { className: "rounded-lg bg-white p-4 text-sm text-ink/70", "data-ab-id": "catalogo-sem-banco", children: "O cat\u00E1logo aparece aqui quando o banco do site estiver ligado." }));
    if (state.status === 'carregando')
        return _jsx("p", { className: "text-sm text-ink/60", children: "Carregando\u2026" });
    if (state.status === 'erro')
        return (_jsxs("p", { className: "rounded-lg bg-white p-4 text-sm text-red-700", children: ["N\u00E3o foi poss\u00EDvel carregar: ", state.message] }));
    return null;
}
//# sourceMappingURL=CatalogNotice.js.map