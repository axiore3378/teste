import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { PackageSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CatalogNotice } from '../components/CatalogNotice';
import { ItemCard } from '../components/ItemCard';
import { business } from '../lib/business';
import { loadCatalog } from '../lib/catalog';
/** Catálogo completo, agrupado por categoria, com filtro. */
export default function Catalogo() {
    const [state, setState] = useState({ status: 'carregando' });
    const [categoria, setCategoria] = useState('');
    useEffect(() => {
        void loadCatalog().then(setState);
    }, []);
    const itens = state.status === 'ok'
        ? state.itens.filter((i) => !categoria || i.categoria_id === categoria)
        : [];
    return (_jsxs("section", { className: "mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:px-8", "data-ab-id": "catalogo", children: [_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("h1", { className: "font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl", "data-ab-id": "catalogo-titulo", children: business.catalog.title }), _jsx("p", { className: "max-w-2xl text-lg text-muted", "data-ab-id": "catalogo-subtitulo", children: "Confira tudo o que oferecemos e escolha com calma." })] }), _jsx(CatalogNotice, { state: state }), state.status === 'ok' && state.categorias.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-2", "data-ab-id": "catalogo-categorias", children: [{ id: '', nome: 'Tudo' }, ...state.categorias].map((c) => (_jsx("button", { type: "button", onClick: () => setCategoria(c.id), "aria-pressed": categoria === c.id, className: `min-h-10 rounded-full px-4 text-sm font-medium ring-1 transition-colors ${categoria === c.id ? 'bg-brand text-brand-contrast ring-brand' : 'bg-white text-ink/80 ring-line hover:ring-brand/40'}`, children: c.nome }, c.id || 'tudo'))) })), state.status === 'ok' &&
                (itens.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center gap-3 rounded-card border border-dashed border-black/15 bg-white px-6 py-16 text-center", "data-ab-id": "catalogo-vazio", children: [_jsx("span", { className: "inline-flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand", children: _jsx(PackageSearch, { "aria-hidden": "true", className: "size-7" }) }), _jsx("p", { className: "font-display text-lg font-semibold text-ink", children: "Nenhum item cadastrado ainda." }), _jsx("p", { className: "max-w-sm text-sm text-muted", children: "Assim que o neg\u00F3cio cadastrar, os itens aparecem aqui com foto e pre\u00E7o." })] })) : (_jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: itens.map((i) => (_jsx(ItemCard, { item: i }, i.id))) })))] }));
}
//# sourceMappingURL=Catalogo.js.map