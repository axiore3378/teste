import { activeCampaign } from '../lib/business';
import { WhatsAppButton } from './WhatsAppButton';

/** Faixa da campanha em vigor (Central de Marketing). Some sozinha depois da data final. */
export function CampaignBanner() {
  const c = activeCampaign();
  if (!c) return null;
  return (
    <section className="bg-accent text-ink" data-ab-id="campanha">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-bold" data-ab-id="campanha-titulo">
            {c.titulo}
          </p>
          <p className="text-sm" data-ab-id="campanha-texto">
            {c.texto}
          </p>
        </div>
        <WhatsAppButton
          id="campanha-whatsapp"
          {...(c.item ? { item: c.item } : {})}
          label="Quero aproveitar"
        />
      </div>
    </section>
  );
}
