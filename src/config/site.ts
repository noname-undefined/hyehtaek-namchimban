/**
 * 혜택나침반 사이트 전역 설정 — 단일 관리 지점.
 *
 * - 배포 주소(origin + 서브패스): astro.config.ts 의 SITE_URL / BASE_PATH 환경변수가 정한다.
 *   · 기본값: GitHub Pages 프로젝트 사이트 https://noname-undefined.github.io/hyehtaek-namchimban
 *   · Cloudflare Pages 루트 배포: SITE_URL=https://hyehtaek-namchimban.pages.dev BASE_PATH=/
 *   · 커스텀 도메인 루트 배포: SITE_URL=https://example.kr BASE_PATH=/
 * - 페이지 안의 내부 링크는 모두 `href('/경로/')` 로 감싸 서브패스 배포에서도 깨지지 않게 한다.
 * - 분석/검색 인증: 빈 문자열이면 해당 메타·스크립트가 출력되지 않고, 값을 넣으면 즉시 활성화됩니다.
 */
const FALLBACK_ORIGIN = 'https://noname-undefined.github.io';

/** Astro base 설정값('/' 또는 '/하위경로/')을 끝 슬래시 없는 형태('' 또는 '/하위경로')로 정규화한다. */
function normalizeBasePath(raw: string | undefined): string {
  const trimmed = (raw ?? '').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

const siteOrigin = (import.meta.env.SITE || FALLBACK_ORIGIN).replace(/\/+$/, '');
/** 서브패스 배포 시의 접두 경로(예: '/hyehtaek-namchimban'). 루트 배포면 ''. */
export const BASE_PATH = normalizeBasePath(import.meta.env.BASE_URL);

/** 사이트 내부 절대경로에 base 를 붙인다. '/' → '/hyehtaek-namchimban/', '/guides/' → '/hyehtaek-namchimban/guides/' */
export function href(path: string): string {
  if (!path || path === '/') return `${BASE_PATH}/`;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('#') || path.startsWith('mailto:') || path.startsWith('tel:')) return path;
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

/** HTML 문자열(가이드 본문 등) 안의 루트 상대 href/src 에 base 를 붙인다. */
export function withBaseHtml(html: string): string {
  if (!BASE_PATH) return html;
  return html.replace(/(\b(?:href|src)=")\/(?!\/)/g, `$1${BASE_PATH}/`);
}

export const SITE = {
  /** 사이트 이름 (모든 페이지 제목·헤더·구조화 데이터에 사용) */
  name: '혜택나침반',
  /** 부제 */
  tagline: '2027년, 우리 가족이 받는 돈을 한눈에',
  /** 대표 설명 (홈 기본 description·OG) */
  description:
    '2027년 양육지원급여(아이맞이지원금·아동기본수당)와 프리랜서 원천징수 2.2% 등 달라지는 제도를 브라우저에서 바로 계산합니다. 회원가입·서버 전송 없이 출처와 확인일을 함께 공개합니다.',
  /** 배포 주소(origin + 서브패스, 끝에 슬래시 없이). canonical·OG·sitemap·robots·JSON-LD가 모두 이 값에서 파생된다. */
  url: `${siteOrigin}${BASE_PATH}`,
  /** 언어 */
  lang: 'ko',
  locale: 'ko_KR',
  /** 정책 데이터 확인 기준일 (모든 페이지에 표시) */
  checkedAt: '2026-12-25',
  /** Open Graph 기본 이미지 (public/ 아래 경로) */
  ogImage: '/og-image.png',
  /** 문의·제보 이메일. 비워 두면 contact 페이지에서 mailto 링크가 숨겨지고 안내 문구만 표시됩니다. */
  contactEmail: '',
  /** GitHub 저장소·이슈 주소. 비워 두면 contact 페이지에서 이슈 링크를 숨깁니다. */
  githubUrl: 'https://github.com/noname-undefined/hyehtaek-namchimban',
  githubIssuesUrl: 'https://github.com/noname-undefined/hyehtaek-namchimban/issues',
  /** 분석 도구 — 빈 값이면 출력되지 않음 */
  analytics: {
    /** Google Analytics 4 Measurement ID, 예: 'G-XXXXXXXXXX' */
    ga4MeasurementId: 'G-J9X7HK305S',
    /** Cloudflare Web Analytics 비콘 토큰 (쿠키 없음) */
    cloudflareWebAnalyticsToken: '',
  },
  /** 검색엔진 소유확인 메타 태그 — 빈 값이면 출력되지 않음 */
  verification: {
    googleSearchConsole: '',
    naverSearchAdvisor: '',
    bingWebmaster: '',
  },
  /** 사이트 최초 공개일 */
  launchedAt: '2026-12-25',
} as const;

export type SiteConfig = typeof SITE;

/** 경로를 정규화해 절대 URL로 만듭니다. */
export function absoluteUrl(path: string = '/'): string {
  const base = SITE.url.replace(/\/+$/, '');
  if (!path) return `${base}/`;
  if (/^https?:\/\//.test(path)) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** 모든 페이지에 공통으로 넣는 WebSite 구조화 데이터 */
export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${absoluteUrl('/')}#website`,
    name: SITE.name,
    alternateName: '혜택나침반 2027 양육지원금 계산 허브',
    url: absoluteUrl('/'),
    description: SITE.description,
    inLanguage: 'ko-KR',
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: absoluteUrl('/'),
    },
  };
}

/** 전체 사이트 공통(무료 웹앱) 구조화 데이터 */
export function webApplicationJsonLd(overrides: Record<string, unknown> = {}) {
  return {
    '@type': 'WebApplication',
    '@id': `${absoluteUrl('/')}#webapp`,
    name: `${SITE.name} — 2027 양육지원금·혜택 계산 허브`,
    url: absoluteUrl('/'),
    description: SITE.description,
    applicationCategory: 'FinanceApplication',
    applicationSubCategory: '생활 지원금 계산기',
    operatingSystem: 'Any (웹 브라우저)',
    browserRequirements: 'JavaScript가 활성화된 최신 웹 브라우저',
    inLanguage: 'ko-KR',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'KRW',
    },
    ...overrides,
  };
}
