import config from '../metrics.json';

/**
 * Contagem sem cookies (8.5). Manda só o evento, a página, o nome do item e o
 * domínio de onde o visitante veio. Nada é guardado no navegador e nenhuma
 * pessoa é identificada. Fica desligado até a contagem ser ligada no painel
 * (src/metrics.json) e não conta nada dentro da prévia da plataforma.
 */
export type MetricEvent = 'visit' | 'item_view' | 'click_whatsapp' | 'share' | 'form_submit';

const inPreview = typeof window !== 'undefined' && window.top !== window.self;
const enabled = Boolean(config.endpoint && config.key) && !inPreview;
let referrerSent = false;

function currentPath(): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = window.location.pathname;
  return (p.startsWith(base) ? p.slice(base.length) : p) || '/';
}

function origin(): string {
  if (referrerSent) return '';
  referrerSent = true;
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : '';
    return host && host !== window.location.hostname ? host : '';
  } catch {
    return '';
  }
}

export function track(event: MetricEvent, item = ''): void {
  if (!enabled) return;
  const body = JSON.stringify({
    k: config.key,
    e: event,
    p: currentPath(),
    i: item.slice(0, 120),
    ...(event === 'visit' ? { r: origin() } : {}),
  });
  try {
    if (navigator.sendBeacon?.(config.endpoint, new Blob([body], { type: 'text/plain' }))) return;
  } catch {
    // segue para o fetch
  }
  void fetch(config.endpoint, {
    method: 'POST',
    body,
    keepalive: true,
    mode: 'no-cors',
    headers: { 'content-type': 'text/plain' },
  }).catch(() => undefined);
}
