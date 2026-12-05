import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { ContactForm } from '../components/ContactForm';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business } from '../lib/business';
import { loadCatalog } from '../lib/catalog';
/** Pedido de orçamento: escolhe o serviço (do catálogo) e envia; chega em Mensagens recebidas. */
export default function Orcamento() {
    const [itens, setItens] = useState([]);
    const [item, setItem] = useState('');
    useEffect(() => {
        void loadCatalog().then((s) => {
            if (s.status === 'ok')
                setItens(s.itens);
        });
    }, []);
    return (_jsxs("section", { className: "mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12", "data-ab-id": "orcamento", children: [_jsx("h1", { className: "font-display text-3xl font-bold text-ink", "data-ab-id": "orcamento-titulo", children: "Pedir or\u00E7amento" }), _jsx("p", { className: "text-ink/70", "data-ab-id": "orcamento-texto", children: "Conte o que voc\u00EA precisa. Respondemos sem compromisso." }), itens.length > 0 && (_jsxs("label", { className: "flex flex-col gap-1 text-sm font-medium text-ink", children: [business.catalog.singular, _jsxs("select", { className: "rounded-lg border border-black/15 bg-white px-3 py-2", value: item, onChange: (e) => setItem(e.target.value), children: [_jsx("option", { value: "", children: "N\u00E3o sei ainda" }), itens.map((i) => (_jsx("option", { value: i.nome, children: i.nome }, i.id)))] })] })), _jsx(ContactForm, { assunto: "orcamento", item: item, id: "orcamento-form", submitLabel: "Pedir or\u00E7amento" }), _jsx(WhatsAppButton, { id: "orcamento-whatsapp", ...(item ? { item } : {}), label: "Ou pe\u00E7a pelo WhatsApp" })] }));
}
//# sourceMappingURL=Orcamento.js.map