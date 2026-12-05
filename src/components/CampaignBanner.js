import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { activeCampaign } from '../lib/business';
import { WhatsAppButton } from './WhatsAppButton';
/** Faixa da campanha em vigor (Central de Marketing). Some sozinha depois da data final. */
export function CampaignBanner() {
    const c = activeCampaign();
    if (!c)
        return null;
    return (_jsx("section", { className: "bg-accent text-ink", "data-ab-id": "campanha", children: _jsxs("div", { className: "mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { className: "flex flex-col gap-1", children: [_jsx("p", { className: "font-display text-xl font-bold", "data-ab-id": "campanha-titulo", children: c.titulo }), _jsx("p", { className: "text-sm", "data-ab-id": "campanha-texto", children: c.texto })] }), _jsx(WhatsAppButton, { id: "campanha-whatsapp", ...(c.item ? { item: c.item } : {}), label: "Quero aproveitar" })] }) }));
}
//# sourceMappingURL=CampaignBanner.js.map