/**
 * dataLayer events. Never put personal data (name, email, phone, message) in an event.
 * Add ?debug=events to any URL to log every push to the console (used for the test log).
 */
type Ev = Record<string, string | number | string[] | undefined>;
declare global { interface Window { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void } }

window.dataLayer = window.dataLayer || [];
const debug = new URLSearchParams(location.search).get('debug') === 'events' || sessionStorage.getItem('f2g-debug') === '1';
if (debug) sessionStorage.setItem('f2g-debug', '1');

const PII = /@|\+?\d[\d\s-]{7,}/;
export function pushEvent(event: string, data: Ev = {}) {
  for (const [k, v] of Object.entries(data)) {
    if (typeof v === 'string' && PII.test(v)) delete data[k]; // belt and braces: no emails or phone numbers
  }
  const payload = { event, page_path: location.pathname, ...data };
  window.dataLayer.push(payload);
  if (debug) console.info('[dataLayer]', JSON.stringify(payload));
}

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('a, button');
  if (!a) return;
  const href = a.getAttribute('href') ?? '';
  const named = a.dataset.track;
  if (named === 'marketplace_click') return pushEvent('marketplace_click', { marketplace: a.dataset.marketplace, product: a.dataset.product ?? 'all' });
  if (named === 'sample_cta_click') return pushEvent('sample_cta_click', { cta_location: a.dataset.location ?? 'page', product: a.dataset.product });
  if (named === 'catalogue_download' || /\.pdf($|\?)/i.test(href)) return pushEvent('catalogue_download', { file_name: href.split('/').pop() });
  if (named === 'whatsapp_click' || href.startsWith('https://wa.me/')) return pushEvent('whatsapp_click', { cta_location: a.dataset.location ?? 'float' });
  if (named === 'phone_click' || href.startsWith('tel:')) return pushEvent('phone_click', { cta_location: a.dataset.location ?? 'page' });
});

/* Consent banner (only rendered when GTM is switched on in facts.ts). */
const banner = document.getElementById('consent');
if (banner) {
  let saved: string | null = null;
  try { saved = localStorage.getItem('f2g-consent'); } catch {}
  if (!saved) banner.hidden = false;
  banner.addEventListener('click', (e) => {
    const v = (e.target as HTMLElement).closest<HTMLElement>('[data-consent]')?.dataset.consent;
    if (!v) return;
    try { localStorage.setItem('f2g-consent', v); } catch {}
    window.gtag?.('consent', 'update', { analytics_storage: v });
    banner.hidden = true;
  });
}
