import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { brl } from '../lib/catalog';
import { hasModule } from '../lib/business';
import { useCart } from '../lib/cart';
import { track } from '../lib/metrics';
import { shareLink } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppButton';
/** Um produto ou serviço do catálogo, com preço (e promoção) e botão de WhatsApp. */
export function ItemCard({ item }) {
    // Conta "item visto" uma vez, quando o cartão aparece na tela.
    const ref = useRef(null);
    const cart = useCart();
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined')
            return;
        const io = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) {
                track('item_view', item.nome);
                io.disconnect();
            }
        }, { threshold: 0.6 });
        io.observe(el);
        return () => io.disconnect();
    }, [item.nome]);
    const promo = item.preco_promocional !== null && item.preco !== null && item.preco_promocional < item.preco;
    return (_jsxs("article", { ref: ref, className: "group flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift", "data-ab-id": "item-card", children: [item.foto_url && (_jsx("div", { className: "aspect-[4/3] overflow-hidden bg-brand/10", children: _jsx("img", { src: item.foto_url, alt: item.nome, loading: "lazy", className: "h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]", "data-ab-id": "item-foto" }) })), _jsxs("div", { className: "flex flex-1 flex-col gap-2 p-5", children: [_jsx("h3", { className: "font-display text-lg font-semibold text-ink", "data-ab-id": "item-nome", children: item.nome }), item.descricao && (_jsx("p", { className: "text-sm leading-relaxed text-muted", "data-ab-id": "item-descricao", children: item.descricao })), item.preco !== null && (_jsx("p", { className: "mt-auto pt-2 text-xl font-bold text-brand", "data-ab-id": "item-preco", children: promo ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "mr-2 text-sm font-normal text-muted line-through", children: brl(item.preco) }), brl(item.preco_promocional)] })) : (brl(item.preco)) })), _jsxs("div", { className: "flex flex-wrap items-center gap-3 pt-2", children: [hasModule('pedidos') && (_jsx("button", { type: "button", onClick: () => cart.add(item), className: "inline-flex min-h-10 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-contrast shadow-brand transition hover:brightness-110", "data-ab-id": "item-adicionar", children: "Adicionar ao pedido" })), _jsx(WhatsAppButton, { item: item.nome, label: "Pedir pelo WhatsApp", id: "item-whatsapp" }), _jsx("a", { href: shareLink(item.nome), target: "_blank", rel: "noreferrer", className: "text-sm font-medium text-brand underline-offset-4 hover:underline", "data-ab-id": "item-compartilhar", onClick: () => track('share', item.nome), children: "Compartilhar" })] })] })] }));
}
//# sourceMappingURL=ItemCard.js.map