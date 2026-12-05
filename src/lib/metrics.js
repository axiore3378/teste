import config from '../metrics.json';
const inPreview = typeof window !== 'undefined' && window.top !== window.self;
const enabled = Boolean(config.endpoint && config.key) && !inPreview;
let referrerSent = false;
function currentPath() {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    const p = window.location.pathname;
    return (p.startsWith(base) ? p.slice(base.length) : p) || '/';
}
function origin() {
    if (referrerSent)
        return '';
    referrerSent = true;
    try {
        const host = document.referrer ? new URL(document.referrer).hostname : '';
        return host && host !== window.location.hostname ? host : '';
    }
    catch {
        return '';
    }
}
export function track(event, item = '') {
    if (!enabled)
        return;
    const body = JSON.stringify({
        k: config.key,
        e: event,
        p: currentPath(),
        i: item.slice(0, 120),
        ...(event === 'visit' ? { r: origin() } : {}),
    });
    try {
        if (navigator.sendBeacon?.(config.endpoint, new Blob([body], { type: 'text/plain' })))
            return;
    }
    catch {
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
//# sourceMappingURL=metrics.js.map