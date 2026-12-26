interface SeoMetaInput {
  title: string;
  description: string;
  canonicalBaseUrl?: string;
  path?: string;
  robots?: string;
  jsonLd?: Record<string, unknown>;
}

export function applySeoMeta({
  title,
  description,
  canonicalBaseUrl,
  path = '',
  robots = 'index, follow',
  jsonLd,
}: SeoMetaInput) {
  if (typeof document === 'undefined') return;
  document.title = title;

  const setMeta = (selector: string, content: string, attr = 'content') => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, content);
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);

  let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
  if (!robotsMeta) {
    robotsMeta = document.createElement('meta');
    robotsMeta.name = 'robots';
    document.head.appendChild(robotsMeta);
  }
  robotsMeta.content = robots;

  if (canonicalBaseUrl) {
    const cleanBase = canonicalBaseUrl.replace(/\/$/, '');
    const url = `${cleanBase}${path}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
    setMeta('meta[property="og:url"]', url);
  }

  if (jsonLd) {
    let script = document.getElementById('ranas-page-ld-json') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'ranas-page-ld-json';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }
}

/**
 * Analytics event tracking stub (GA4 / GTM).
 * Fires silently only when a real Measurement ID is configured on window.gtag.
 */
export type AnalyticsEventName =
  | 'book_now_click'
  | 'booking_enquiry_submit'
  | 'property_page_view'
  | 'ota_outbound_click'
  | 'whatsapp_click'
  | 'contact_form_submit'
  | 'language_change'
  | 'hero_skip_intro'
  | 'hero_quick_booking_continue';

export function trackEvent(eventName: AnalyticsEventName, params?: Record<string, string | number>) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, params || {});
  }
}
