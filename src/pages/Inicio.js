import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { ArrowRight, CalendarDays, Clock, MapPin, MessageCircle, ShoppingBag, Store, } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CampaignBanner } from '../components/CampaignBanner';
import { CatalogNotice } from '../components/CatalogNotice';
import { ItemCard } from '../components/ItemCard';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business, hasModule } from '../lib/business';
import { loadCatalog } from '../lib/catalog';
/** Passos do "como funciona", só com o que o negócio realmente oferece. */
function passos() {
    const lista = [];
    if (hasModule('catalogo'))
        lista.push({
            icon: Store,
            titulo: `Veja ${business.catalog.title.toLowerCase()}`,
            texto: 'Preços claros e tudo explicado, sem precisar perguntar.',
        });
    if (hasModule('agendamentos'))
        lista.push({
            icon: CalendarDays,
            titulo: 'Escolha o seu horário',
            texto: 'Agende pelo site em poucos passos, quando for melhor para você.',
        });
    if (hasModule('pedidos'))
        lista.push({
            icon: ShoppingBag,
            titulo: 'Monte o seu pedido',
            texto: 'Adicione os itens e envie. A gente confirma com você.',
        });
    if (business.contact.whatsapp)
        lista.push({
            icon: MessageCircle,
            titulo: 'Fale pelo WhatsApp',
            texto: 'Tire dúvidas e combine os detalhes direto com a gente.',
        });
    return lista;
}
/** Página inicial: apresentação, chamada principal, destaques do catálogo e como funciona. */
export default function Inicio() {
    const [destaques, setDestaques] = useState({ status: 'carregando' });
    useEffect(() => {
        if (hasModule('catalogo'))
            void loadCatalog(true).then(setDestaques);
    }, []);
    const { address, hours } = business.contact;
    const comoFunciona = passos();
    return (_jsxs(_Fragment, { children: [_jsxs("section", { className: "relative isolate overflow-hidden bg-brand text-brand-contrast", "data-ab-id": "inicio-hero", children: [_jsx("div", { "aria-hidden": "true", className: "absolute inset-0 -z-10 bg-gradient-to-br from-brand via-brand to-accent/50" }), _jsx("div", { "aria-hidden": "true", className: "absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-accent/30 blur-3xl" }), _jsx("div", { "aria-hidden": "true", className: "absolute -bottom-40 -left-24 -z-10 size-[24rem] rounded-full bg-white/10 blur-3xl" }), _jsxs("div", { className: "mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28", children: [_jsx("h1", { className: "max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl", "data-ab-id": "inicio-titulo", children: business.home.headline }), _jsx("p", { className: "max-w-2xl text-lg leading-relaxed opacity-90 sm:text-xl", "data-ab-id": "inicio-subtitulo", children: business.home.subheadline }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [hasModule('catalogo') && (_jsxs(Link, { to: "/catalogo", className: "inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-6 font-semibold text-ink shadow-lift transition hover:-translate-y-0.5 hover:brightness-105", "data-ab-id": "inicio-cta", children: [business.home.cta, _jsx(ArrowRight, { "aria-hidden": "true", className: "size-5" })] })), _jsx(WhatsAppButton, { id: "inicio-whatsapp" })] }), (address || hours) && (_jsxs("ul", { className: "mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm opacity-90", "data-ab-id": "inicio-infos", children: [hours && (_jsxs("li", { className: "inline-flex items-center gap-2", children: [_jsx(Clock, { "aria-hidden": "true", className: "size-4" }), hours] })), address && (_jsxs("li", { className: "inline-flex items-center gap-2", children: [_jsx(MapPin, { "aria-hidden": "true", className: "size-4" }), address] }))] }))] })] }), _jsx(CampaignBanner, {}), hasModule('catalogo') && (_jsxs("section", { className: "mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:px-8", "data-ab-id": "inicio-destaques", children: [_jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [_jsx("h2", { className: "font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl", "data-ab-id": "inicio-destaques-titulo", children: "Destaques" }), _jsxs(Link, { to: "/catalogo", className: "inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline", "data-ab-id": "inicio-ver-tudo", children: ["Ver tudo", _jsx(ArrowRight, { "aria-hidden": "true", className: "size-4" })] })] }), _jsx(CatalogNotice, { state: destaques }), destaques.status === 'ok' &&
                        (destaques.itens.length === 0 ? (_jsx("p", { className: "rounded-card border border-dashed border-black/15 bg-white px-6 py-10 text-center text-sm text-muted", children: "Marque itens como destaque na \u00E1rea do neg\u00F3cio para aparecerem aqui." })) : (_jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: destaques.itens.map((i) => (_jsx(ItemCard, { item: i }, i.id))) })))] })), comoFunciona.length > 1 && (_jsx("section", { className: "border-y border-line bg-white", "data-ab-id": "inicio-como-funciona", children: _jsxs("div", { className: "mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8", children: [_jsx("h2", { className: "font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl", "data-ab-id": "inicio-como-funciona-titulo", children: "Como funciona" }), _jsx("ol", { className: `grid gap-6 sm:grid-cols-2 ${comoFunciona.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`, children: comoFunciona.map((p, n) => (_jsxs("li", { className: "flex flex-col gap-3 rounded-card border border-line bg-surface/60 p-6", children: [_jsxs("span", { className: "flex items-center gap-3", children: [_jsx("span", { className: "inline-flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand", children: _jsx(p.icon, { "aria-hidden": "true", className: "size-6" }) }), _jsxs("span", { className: "text-sm font-semibold text-muted", children: ["Passo ", n + 1] })] }), _jsx("span", { className: "font-display text-lg font-semibold text-ink", children: p.titulo }), _jsx("span", { className: "text-sm leading-relaxed text-muted", children: p.texto })] }, p.titulo))) })] }) }))] }));
}
//# sourceMappingURL=Inicio.js.map