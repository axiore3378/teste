/**
 * Links oficiais do WhatsApp (wa.me): abrem a conversa com a mensagem pronta.
 * Funcionam sem contrato nem API. Números brasileiros sem o 55 ganham o código do país.
 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10) return null;
  return digits.length <= 11 ? `55${digits}` : digits;
}

export function whatsappLink(phone: string, message = ''): string | null {
  const n = normalizePhone(phone);
  if (!n) return null;
  return message ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : `https://wa.me/${n}`;
}

/** Troca {item} pelo nome do produto ou serviço. */
export const fillMessage = (template: string, item: string) => template.replaceAll('{item}', item);

/** Compartilhar um produto ou serviço: o visitante escolhe para quem mandar no WhatsApp. */
export function shareLink(item: string): string {
  const url =
    typeof window === 'undefined'
      ? ''
      : `${window.location.origin}${import.meta.env.BASE_URL}catalogo`;
  return `https://wa.me/?text=${encodeURIComponent(`${item} — ${url}`)}`;
}
