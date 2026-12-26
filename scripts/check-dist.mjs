/**
 * dist 정적 산출물 검증 스크립트
 * - 필수 파일(sitemap, robots.txt, _headers, 각 페이지 HTML) 존재
 * - 모든 HTML 페이지: 고유 title/description, canonical, OG, viewport, lang=ko, JSON-LD 유효성, h1 존재
 * - 내부 링크(경로·앵커)가 실제 산출물에 존재하는지 확인
 * 사용법: npm run build 이후 `node scripts/check-dist.mjs`
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
// astro.config.ts 와 같은 기본값: GitHub Pages 프로젝트 사이트(서브패스 포함). 루트 배포는 BASE_PATH=/ 로 조정한다.
const SITE_ORIGIN = (process.env.SITE_URL || 'https://noname-undefined.github.io').replace(/\/+$/, '');
const BASE_PATH = (process.env.BASE_PATH === undefined ? '/hyehtaek-namchimban' : process.env.BASE_PATH)
  .replace(/^\/+|\/+$/g, '');
const BASE = BASE_PATH ? `/${BASE_PATH}` : '';
const SITE_URL = `${SITE_ORIGIN}${BASE}`;

const failures = [];
function check(cond, message) {
  if (!cond) {
    failures.push(message);
    console.error(`  ✗ ${message}`);
  }
}
function ok(message) {
  console.log(`  ✓ ${message}`);
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(2);
}

console.log('[check-dist] 필수 파일');
const required = [
  'sitemap-index.xml',
  'sitemap-0.xml',
  'robots.txt',
  '_headers',
  'favicon.svg',
  'og-image.png',
  '404.html',
  'index.html',
  '2027-changes/index.html',
  'guides/index.html',
  'calculator/child-benefit/index.html',
  'calculator/2027-withholding/index.html',
  'privacy/index.html',
  'terms/index.html',
  'sources/index.html',
  'about/index.html',
  'contact/index.html',
  'bus-terminals/index.html',
];
for (const rel of required) {
  check(fs.existsSync(path.join(dist, rel)), `필수 파일 ${rel}`);
}
ok(`${required.length}개 필수 파일 확인`);

// _headers 보안 헤더
const headersText = fs.readFileSync(path.join(dist, '_headers'), 'utf8');
for (const h of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Content-Security-Policy']) {
  check(headersText.includes(h), `_headers 에 ${h}`);
}
ok('_headers 보안 헤더 확인');

// robots + sitemap
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
check(robots.includes(`Sitemap: ${SITE_URL}/sitemap-index.xml`), 'robots.txt Sitemap URL');
const sitemapIndex = fs.readFileSync(path.join(dist, 'sitemap-index.xml'), 'utf8');
check(sitemapIndex.includes(`${SITE_URL}/sitemap-0.xml`), 'sitemap-index.xml -> sitemap-0.xml');
const sitemap0 = fs.readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
const sitemapUrls = [...sitemap0.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(`sitemap URL ${sitemapUrls.length}개`);

// HTML 페이지 검사
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const titles = new Map();
const descriptions = new Map();
const pageUrls = new Set();

function decode(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function urlForFile(file) {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

function fileForPath(pathname) {
  const clean = decodeURIComponent(pathname.split('#')[0].split('?')[0]);
  const candidates = [];
  if (clean.endsWith('/')) candidates.push(path.join(dist, clean, 'index.html'));
  else candidates.push(path.join(dist, clean), path.join(dist, clean, 'index.html'));
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
}

const idsByFile = new Map();
function getIds(file) {
  if (!idsByFile.has(file)) {
    const s = fs.readFileSync(file, 'utf8');
    idsByFile.set(file, new Set([...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsByFile.get(file);
}

const linkIssues = [];
for (const file of htmlFiles) {
  const rel = path.relative(dist, file);
  const s = fs.readFileSync(file, 'utf8');
  const url = urlForFile(file);
  pageUrls.add(url);
  const is404 = rel === '404.html';

  const title = (s.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1];
  check(Boolean(title && title.trim()), `${rel}: title 없음`);
  if (title) {
    check(!titles.has(title), `${rel}: title 중복 (${titles.get(title)})`);
    titles.set(title, rel);
  }

  const desc = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  check(Boolean(desc && desc.length >= 50), `${rel}: meta description 누락/짧음`);
  if (desc) {
    check(!descriptions.has(desc), `${rel}: description 중복 (${descriptions.get(desc)})`);
    descriptions.set(desc, rel);
  }

  const canonical = (s.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  check(Boolean(canonical && canonical.startsWith(SITE_URL)), `${rel}: canonical 없음/불일치`);
  if (!is404) {
    check(sitemapUrls.includes(canonical), `${rel}: sitemap에 canonical URL 없음 (${canonical})`);
  }

  for (const prop of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:site_name']) {
    check(s.includes(`property="${prop}"`), `${rel}: ${prop} 메타 없음`);
  }
  check(s.includes('name="twitter:card"'), `${rel}: twitter:card 없음`);
  check(s.includes('<html lang="ko"'), `${rel}: lang=ko 아님`);
  check(s.includes('name="viewport"'), `${rel}: viewport 없음`);

  // JSON-LD 유효성
  const ldBlocks = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  check(ldBlocks.length >= 1, `${rel}: JSON-LD 없음`);
  for (const block of ldBlocks) {
    try {
      const parsed = JSON.parse(block);
      check(Boolean(parsed['@context'] && parsed['@type']), `${rel}: JSON-LD @context/@type 누락`);
    } catch (e) {
      check(false, `${rel}: JSON-LD 파싱 실패 (${e.message})`);
    }
  }

  // h1
  const h1Count = (s.match(/<h1[\s>]/g) || []).length;
  check(h1Count === 1, `${rel}: h1 개수 ${h1Count}`);

  // 내부 링크 검사 (서브패스 배포 시 모든 내부 링크는 BASE 접두 경로를 가져야 한다)
  const hrefs = [...s.matchAll(/href="([^"]+)"/g)].map((m) => decode(m[1]));
  for (const href of hrefs) {
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const [pathPart, hash] = href.split('#');
    if (BASE) {
      const hasBase = pathPart === BASE || pathPart.startsWith(`${BASE}/`);
      check(hasBase, `${rel}: 서브패스(base ${BASE}) 누락 ${href}`);
      check(!pathPart.startsWith(`${BASE}${BASE}/`), `${rel}: 서브패스 중복 ${href}`);
      if (!hasBase) continue;
    }
    const relPath = BASE ? pathPart.slice(BASE.length) || '/' : pathPart || '/';
    if (relPath.startsWith('/_astro/') || relPath === '/favicon.svg' || relPath === '/og-image.png' || relPath === '/sitemap-index.xml') {
      check(fs.existsSync(path.join(dist, relPath)), `${rel}: 정적 자산 파일 없음 ${href}`);
      continue;
    }
    const target = fileForPath(relPath);
    if (!target || !target.endsWith('.html')) {
      linkIssues.push(`${rel}: 깨진 내부 링크 ${href}`);
      continue;
    }
    if (hash) {
      const ids = getIds(target);
      if (!ids.has(hash)) linkIssues.push(`${rel}: 앵커 없음 ${href}`);
    }
  }
}

for (const issue of [...new Set(linkIssues)]) check(false, issue);
ok(`HTML ${htmlFiles.length}페이지 — title/description 고유, canonical·OG·JSON-LD·h1 확인, 내부 링크 ${linkIssues.length === 0 ? '정상' : '문제 있음'}`);

// sitemap URL이 실제 페이지인지
for (const u of sitemapUrls) {
  check(pageUrls.has(u.replace(SITE_URL, '')), `sitemap URL에 해당 페이지 없음: ${u}`);
}

// 필수 페이지별 주요 콘텐츠 존재 확인
const pageChecks = [
  ['index.html', ['2027 양육지원금 계산기', '2027 달라지는 숫자 대시보드', '가이드', '인기']],
  [
    'calculator/child-benefit/index.html',
    ['아이맞이지원금', '아동기본수당', '소급', '연도별 현금흐름', '현행 대비', 'URL 공유', '즐겨찾기', '법 개정 대기'],
  ],
  ['calculator/2027-withholding/index.html', ['2.2%', '3.3%', '의료보건', '보험모집인', '방문판매', '음료품 계약배달', '지급일']],
  ['2027-changes/index.html', ['10,700원', '10%', '7.19%', '13.90%', '2.2%', '6,929,885원', '65만원', '10세 미만', '10일']],
  ['privacy/index.html', ['localStorage', '개인정보처리방침']],
  ['terms/index.html', ['면책', '복지로']],
  ['sources/index.html', ['정책 변경 로그', '2026-12-25']],
  ['about/index.html', ['서비스 소개']],
  ['contact/index.html', ['제보 양식', 'mailto', 'GitHub']],
  ['bus-terminals/index.html', ['전국 시외·고속버스터미널', '번외 메뉴', '고속버스통합예매', '시외버스 통합예매', '버스타고', '공식 홈페이지에서 시간표 보기', '주요 노선 시간표 수록', '2026-12-28', '2026-12-26', '전주시외버스공용터미널', '청주시외버스터미널', '익산공용버스터미널']],
];
for (const [rel, needles] of pageChecks) {
  const s = fs.readFileSync(path.join(dist, rel), 'utf8');
  for (const n of needles) check(s.includes(n), `${rel}: "${n}" 내용 없음`);
}
ok('핵심 페이지 필수 콘텐츠 확인');

// 버스 터미널 페이지 추가 확인
{
  const bt = fs.readFileSync(path.join(dist, 'bus-terminals/index.html'), 'utf8');
  const cardCount = (bt.match(/data-terminal-item/g) || []).length;
  check(cardCount >= 16, `bus-terminals: 터미널 카드 ${cardCount}곳 (16곳 이상)`);
  const routeRows = (bt.match(/data-route-row/g) || []).length;
  check(routeRows >= 120, `bus-terminals: 화면에 바로 표기한 노선 행 ${routeRows}개 (120개 이상)`);
  check(bt.includes('공식 홈페이지에서 시간표 보기'), 'bus-terminals: 「공식 홈페이지에서 시간표 보기」 링크 문구');
  check(bt.includes('전체 ') && bt.includes('회 출발시각 보기'), 'bus-terminals: 긴 출발시각 목록 인라인 펼침');
  check(bt.includes('href="/hyehtaek-namchimban/bus-terminals/"') || bt.includes(`${BASE}/bus-terminals/`), 'bus-terminals: 헤더·푸터·메인에서 배포 경로 포함 링크');
  const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  check(home.includes(`${BASE}/bus-terminals/`), 'index.html: 번외 버스 터미널 배너 링크');
  ok('버스 터미널 페이지 확인');
}

// 가이드 8편
const guideFiles = htmlFiles.filter((f) => f.includes(`${path.sep}guides${path.sep}`) && !f.endsWith(`${path.sep}guides${path.sep}index.html`));
check(guideFiles.length >= 8, `가이드 페이지 ${guideFiles.length}개 (8편 이상)`);
ok(`가이드 ${guideFiles.length}편 확인`);

if (failures.length > 0) {
  console.error(`\n[check-dist] ${failures.length}개 실패`);
  process.exit(1);
}
console.log('\n[check-dist] 모든 검사 통과');
