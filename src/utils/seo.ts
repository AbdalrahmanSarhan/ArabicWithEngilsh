const SEO_MARKER = 'data-dynamic-seo';

export function setMetaTag(name: string, content: string, isProperty = false): void {
  const attr = isProperty ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    el.setAttribute(SEO_MARKER, 'true');
    document.head.appendChild(el);
  }
  el.content = content;
}

export function setJsonLd(data: Record<string, any>, id = 'seo-jsonld'): void {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    el.setAttribute(SEO_MARKER, 'true');
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function setCanonical(url: string): void {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    el.setAttribute(SEO_MARKER, 'true');
    document.head.appendChild(el);
  }
  el.href = url;
}

export function cleanupSEO(): void {
  document.querySelectorAll(`[${SEO_MARKER}]`).forEach(el => el.remove());
  document.title = 'عربي مع إنجليزي';
}

export interface PageSEOOptions {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  keywords?: string[];
  jsonLd?: Record<string, any> | Record<string, any>[];
}

export function setPageSEO(opts: PageSEOOptions): void {
  document.title = opts.title;

  setMetaTag('description', opts.description);
  if (opts.keywords?.length) {
    setMetaTag('keywords', opts.keywords.join(', '));
  }

  setMetaTag('og:title', opts.title, true);
  setMetaTag('og:description', opts.description, true);
  setMetaTag('og:type', opts.ogType || 'website', true);
  setMetaTag('og:locale', 'ar_AR', true);

  const url = opts.canonical || window.location.href;
  setMetaTag('og:url', url, true);
  setCanonical(url);

  const ogImage = opts.ogImage || `${window.location.origin}/images/og-image.png`;
  setMetaTag('og:image', ogImage, true);
  setMetaTag('og:image:width', '1200', true);
  setMetaTag('og:image:height', '630', true);
  setMetaTag('og:image:type', 'image/png', true);

  setMetaTag('twitter:card', 'summary_large_image');
  setMetaTag('twitter:title', opts.title);
  setMetaTag('twitter:description', opts.description);
  setMetaTag('twitter:image', ogImage);

  if (opts.jsonLd) {
    if (Array.isArray(opts.jsonLd)) {
      opts.jsonLd.forEach((ld, i) => setJsonLd(ld, `seo-jsonld-${i}`));
    } else {
      setJsonLd(opts.jsonLd);
    }
  }
}

export function getBaseUrl(): string {
  return window.location.origin;
}
