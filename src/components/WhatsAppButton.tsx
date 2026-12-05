import { MessageCircle } from 'lucide-react';
import { business } from '../lib/business';
import { track } from '../lib/metrics';
import { fillMessage, whatsappLink } from '../lib/whatsapp';

/** Botão de WhatsApp com mensagem pronta. Sem número informado, não aparece. */
export function WhatsAppButton({
  item,
  label = 'Chamar no WhatsApp',
  id,
}: {
  item?: string;
  label?: string;
  id: string;
}) {
  const message = item
    ? fillMessage(business.whatsappMessage, item)
    : `Olá! Vim pelo site da ${business.name}.`;
  const href = whatsappLink(business.contact.whatsapp, message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-ab-id={id}
      onClick={() => track('click_whatsapp', item ?? '')}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#1f9d55] px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
    >
      <MessageCircle aria-hidden="true" className="size-4" />
      {label}
    </a>
  );
}
