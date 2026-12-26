import { SITE, absoluteUrl } from '../config/site';

export interface Crumb {
  name: string;
  path?: string;
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function articleJsonLd(opts: {
  headline: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
  section?: string;
  keywords?: string[];
}) {
  return {
    '@type': 'Article',
    headline: opts.headline,
    description: opts.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(opts.path) },
    url: absoluteUrl(opts.path),
    datePublished: opts.datePublished ?? SITE.launchedAt,
    dateModified: opts.dateModified ?? SITE.checkedAt,
    inLanguage: 'ko-KR',
    articleSection: opts.section,
    keywords: opts.keywords?.join(', '),
    author: { '@type': 'Organization', name: SITE.name, url: absoluteUrl('/about/') },
    publisher: { '@type': 'Organization', name: SITE.name, url: absoluteUrl('/') },
  };
}

export function webPageJsonLd(opts: { name: string; description: string; path: string }) {
  return {
    '@type': 'WebPage',
    '@id': `${absoluteUrl(opts.path)}#webpage`,
    url: absoluteUrl(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: 'ko-KR',
    isPartOf: { '@type': 'WebSite', '@id': `${absoluteUrl('/')}#website`, name: SITE.name, url: absoluteUrl('/') },
  };
}

export function softwareAppJsonLd(opts: { name: string; description: string; path: string; featureList?: string[] }) {
  return {
    '@type': 'WebApplication',
    name: opts.name,
    url: absoluteUrl(opts.path),
    description: opts.description,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any (웹 브라우저)',
    inLanguage: 'ko-KR',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
    featureList: opts.featureList,
    publisher: { '@type': 'Organization', name: SITE.name, url: absoluteUrl('/') },
  };
}

/** JSON-LD를 HTML에 안전하게 삽입할 문자열로 변환한다. */
export function serializeJsonLd(obj: Record<string, unknown>): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...obj }).replace(/</g, '\\u003c');
}
