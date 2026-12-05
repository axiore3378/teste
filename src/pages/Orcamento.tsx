import { useEffect, useState } from 'react';
import { ContactForm } from '../components/ContactForm';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business } from '../lib/business';
import { loadCatalog, type Item } from '../lib/catalog';

/** Pedido de orçamento: escolhe o serviço (do catálogo) e envia; chega em Mensagens recebidas. */
export default function Orcamento() {
  const [itens, setItens] = useState<Item[]>([]);
  const [item, setItem] = useState('');
  useEffect(() => {
    void loadCatalog().then((s) => {
      if (s.status === 'ok') setItens(s.itens);
    });
  }, []);
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12" data-ab-id="orcamento">
      <h1 className="font-display text-3xl font-bold text-ink" data-ab-id="orcamento-titulo">
        Pedir orçamento
      </h1>
      <p className="text-ink/70" data-ab-id="orcamento-texto">
        Conte o que você precisa. Respondemos sem compromisso.
      </p>
      {itens.length > 0 && (
        <label className="flex flex-col gap-1 text-sm font-medium text-ink">
          {business.catalog.singular}
          <select
            className="rounded-lg border border-black/15 bg-white px-3 py-2"
            value={item}
            onChange={(e) => setItem(e.target.value)}
          >
            <option value="">Não sei ainda</option>
            {itens.map((i) => (
              <option key={i.id} value={i.nome}>
                {i.nome}
              </option>
            ))}
          </select>
        </label>
      )}
      <ContactForm
        assunto="orcamento"
        item={item}
        id="orcamento-form"
        submitLabel="Pedir orçamento"
      />
      <WhatsAppButton
        id="orcamento-whatsapp"
        {...(item ? { item } : {})}
        label="Ou peça pelo WhatsApp"
      />
    </section>
  );
}
