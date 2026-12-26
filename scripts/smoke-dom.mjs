/**
 * 빌드 산출물(dist)을 happy-dom에 올려 실제 번들 스크립트를 실행하는 DOM 스모크 테스트.
 * 사용법: node scripts/smoke-dom.mjs <child-benefit|withholding|changes|home|contact>
 * 빌드(npm run build) 이후에 실행한다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const page = process.argv[2] ?? 'child-benefit';

// astro.config.ts 와 같은 기본값: GitHub Pages 프로젝트 사이트(서브패스 포함).
const SITE_ORIGIN = (process.env.SITE_URL || 'https://noname-undefined.github.io').replace(/\/+$/, '');
const BASE_PATH = (process.env.BASE_PATH === undefined ? '/hyehtaek-namchimban' : process.env.BASE_PATH)
  .replace(/^\/+|\/+$/g, '');
const BASE = BASE_PATH ? `/${BASE_PATH}` : '';
const pageUrl = (p) => `${SITE_ORIGIN}${BASE}${p}`;

const PAGES = {
  'child-benefit': {
    html: 'calculator/child-benefit/index.html',
    url: pageUrl('/calculator/child-benefit/'),
  },
  withholding: {
    html: 'calculator/2027-withholding/index.html',
    url: pageUrl('/calculator/2027-withholding/'),
  },
  changes: {
    html: '2027-changes/index.html',
    url: pageUrl('/2027-changes/'),
  },
  home: {
    html: 'index.html',
    url: pageUrl('/'),
  },
  contact: {
    html: 'contact/index.html',
    url: pageUrl('/contact/'),
  },
  guide: {
    html: 'guides/2027-child-benefit-schedule/index.html',
    url: pageUrl('/guides/2027-child-benefit-schedule/'),
  },
  'bus-terminals': {
    html: 'bus-terminals/index.html',
    url: pageUrl('/bus-terminals/'),
  },
};

const config = PAGES[page];
if (!config) {
  console.error(`unknown page: ${page}`);
  process.exit(2);
}

const htmlPath = path.join(dist, config.html);
if (!fs.existsSync(htmlPath)) {
  console.error(`dist file not found: ${htmlPath} (run npm run build first)`);
  process.exit(2);
}
const html = fs.readFileSync(htmlPath, 'utf8');
const scriptMatch = html.match(/<script type="module" src="([^"]*\/_astro\/[^"]+)"/);
// happy-dom은 외부 CSS/스크립트 로딩이 비활성이라 해당 태그를 제거하고 번들은 직접 import한다.
const htmlForDom = html
  .replace(/<script\b[^>]*\bsrc="[^"]*\/_astro\/[^"]+"[^>]*><\/script>/g, '')
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, '');
const scriptRel = scriptMatch
  ? scriptMatch[1].startsWith(`${BASE}/`)
    ? scriptMatch[1].slice(BASE.length)
    : scriptMatch[1]
  : null;

const failures = [];
function check(cond, message) {
  if (cond) {
    console.log(`  ✓ ${message}`);
  } else {
    console.log(`  ✗ ${message}`);
    failures.push(message);
  }
}
function $(sel) {
  return document.querySelector(sel);
}
function $$(sel) {
  return Array.from(document.querySelectorAll(sel));
}
function fire(el, type) {
  el.dispatchEvent(new Event(type, { bubbles: true }));
}
function setRadio(form, name, value) {
  const el = form.querySelector(`input[name="${name}"][value="${value}"]`);
  el.checked = true;
  fire(form, 'change');
}

GlobalRegistrator.register({ url: config.url });
document.open();
document.write(htmlForDom);
document.close();

if (scriptRel) {
  const bundlePath = path.join(dist, scriptRel.slice(1));
  await import(pathToFileURL(bundlePath).href);
} else {
  // Astro가 외부 import가 없는 작은 스크립트를 HTML 안에 인라인한 경우 직접 실행한다.
  const inlineScripts = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const code of inlineScripts) {
    new Function(code)();
  }
}

console.log(`[smoke-dom] ${page}`);

if (page === 'child-benefit') {
  const form = $('#cb-form');
  check(document.title.includes('2027 양육지원금 계산기'), 'title');
  check($('#cb-results') && !$('#cb-results').classList.contains('hidden'), '결과 영역 표시');
  check($('#cb-overview').textContent.includes('4,840만원'), '기본 조건 총액 4,840만원');
  check($('#cb-children').textContent.includes('250만원'), '아이맞이지원금 회차당 250만원');
  check($('#cb-children').textContent.includes('2027년 3월'), '1회차 2027년 3월');
  check($('#cb-yearly').textContent.includes('2027년') && $('#cb-yearly').textContent.includes('2040년'), '연도별 표 2027~2040');
  check($('#cb-compare').textContent.includes('+1,280만원'), '현행 대비 +1,280만원');

  setRadio(form, 'region', 'priority');
  check(window.location.search.includes('region=priority') && window.location.search.includes('birth=2027-03-15'), 'URL 쿼리 갱신');
  check($('#cb-overview').textContent.includes('6,900만원'), '우대지역 총액 6,900만원');
  check($('#cb-compare').textContent.includes('증감을 표시하지 않습니다') || !$('#cb-compare').textContent.includes('+1,280만원'), '우대지역은 현행 비교 숨김');

  setRadio(form, 'region', 'general');
  $('#cb-birth').value = '2027-01-15';
  fire(form, 'change');
  check($('#cb-settlement').textContent.includes('2027년 1월생 소급'), '1월생 정산 안내 표시');
  check($('#cb-settlement').textContent.includes('300만원'), '1월생 차감 300만원');
  check($('#cb-settlement').textContent.includes('800만원'), '1월생 기존 급여 800만원');

  $('#cb-birth').value = '2027-07-15';
  fire(form, 'change');
  check($('#cb-settlement').textContent.includes('정산 대상이 아닙니다'), '7월생은 정산 비대상 안내');

  $('#cb-birth').value = '2027-03-15';
  fire(form, 'change');
  $('#cb-twins').checked = true;
  fire(form, 'change');
  check($('#cb-overview').textContent.includes('9,880만원'), '첫째 쌍둥이 합산 9,880만원');
  check($('#cb-children').textContent.includes('아이 2'), '쌍둥이 두 아이 블록');

  $('#cb-twins').checked = false;
  setRadio(form, 'care', 'institution');
  check($('#cb-overview').textContent.includes('4,120만원'), '어린이집 총액 4,120만원');
  setRadio(form, 'care', 'home');

  $('#cb-birth').value = '2026-12-31';
  fire(form, 'change');
  check($('#cb-overview').textContent.includes('적용 대상이 아닙니다'), '2026년생 비대상 안내');

  $('#cb-reset').click();
  check($('#cb-overview').textContent.includes('4,840만원'), '초기화 후 기본 결과');

  // 즐겨찾기 토글
  $('#cb-fav').click();
  const favs = JSON.parse(localStorage.getItem('hn:favorites:v1') || '[]');
  check(favs.length === 1 && favs[0].id === 'child-benefit', '즐겨찾기 localStorage 저장');
  check(favs[0]?.href === `${BASE}/calculator/child-benefit/`, `즐겨찾기 링크에 배포 경로 반영 (${BASE}/calculator/child-benefit/)`);
  $('#cb-fav').click();
  check(JSON.parse(localStorage.getItem('hn:favorites:v1') || '[]').length === 0, '즐겨찾기 해제');
}

if (page === 'withholding') {
  const form = $('#wh-form');
  check($('#wh-results') && !$('#wh-results').classList.contains('hidden'), '결과 영역 표시');
  check($('#wh-main').textContent.includes('2,934,000원'), '2027 실수령 2,934,000원');
  check($('#wh-main').textContent.includes('2,901,000원'), '2026 실수령 2,901,000원');
  check($('#wh-table').textContent.includes('396,000원'), '연 차액 396,000원');
  check($('#wh-main').textContent.includes('33,000원'), '월 차액 33,000원');

  $('#wh-gross').value = '1000000';
  fire($('#wh-gross'), 'input');
  check($('#wh-main').textContent.includes('978,000원'), '월 100만원 2027 실수령 978,000원');
  check($('#wh-main').textContent.includes('11,000원'), '월 100만원 차액 11,000원');

  $('#wh-exception').checked = true;
  fire(form, 'change');
  check($('#wh-main').textContent.includes('차액 없음'), '예외 직종 차액 없음');
  $('#wh-exception').checked = false;
  fire(form, 'change');

  setRadio(form, 'period', 'year');
  $('#wh-gross').value = '30000000';
  fire($('#wh-gross'), 'input');
  check($('#wh-table').textContent.includes('27,500원'), '연 3,000만원 월 환산 차액 27,500원');
  check($('#wh-table').textContent.includes('330,000원'), '연 차액 330,000원');

  $('#wh-reset').click();
  check($('#wh-main').textContent.includes('2,934,000원'), '초기화 후 기본 결과');
}

if (page === 'changes') {
  const items = $$('#changes-grid > li');
  check(items.length >= 20, `정책 카드 ${items.length}개`);
  check(items.every((li) => !li.hidden), '초기 전체 표시');
  const pending = items.filter((li) => li.dataset.status === 'pending');
  $('[data-status-filter="pending"]').click();
  check(pending.every((li) => !li.hidden) && items.filter((li) => !li.hidden).length === pending.length, '대기 필터');
  $('[data-status-filter="confirmed"]').click();
  check(items.filter((li) => !li.hidden).every((li) => li.dataset.status === 'confirmed'), '확정 필터');
  $('[data-status-filter="all"]').click();
  check(items.every((li) => !li.hidden), '전체 필터 복원');
}

if (page === 'home') {
  const cards = $$('[data-tool-card]');
  check(cards.length === 6, '도구 카드 6개');
  const search = $('#tool-search');
  search.value = '원천징수';
  fire(search, 'input');
  check(cards.filter((c) => !c.closest('li').hidden).length >= 1, '검색 결과 표시');
  check(cards.filter((c) => !c.closest('li').hidden).length < cards.length, '검색으로 일부 숨김');
  search.value = '';
  fire(search, 'input');
  $('[data-filter="세금"]').click();
  check(cards.filter((c) => !c.closest('li').hidden).length === 1, '세금 필터 1개');
  $('[data-filter="전체"]').click();
  check(cards.every((c) => !c.closest('li').hidden), '전체 필터 복원');

  const favBtn = $('[data-fav-toggle]');
  favBtn.click();
  check(!$('#favorites').classList.contains('hidden'), '즐겨찾기 섹션 표시');
  check($('#fav-list').querySelectorAll('li').length === 1, '즐겨찾기 목록 1개');
}

if (page === 'contact') {
  $('#c-body').value = '우대지역 아동기본수당 중복 적용 기준을 알려주세요';
  fire($('#c-body'), 'input');
  check($('#c-preview').value.includes('정정·제안 내용: 우대지역'), '제보 양식 미리보기 생성');
  check($('#c-error').classList.contains('hidden'), '오류 메시지 숨김');
}

if (page === 'guide') {
  check($$('script[type="application/ld+json"]').length >= 3, 'JSON-LD 3개 이상');
}

if (page === 'bus-terminals') {
  check(document.title.includes('전국 시외·고속버스터미널'), 'title');
  const items = $$('[data-terminal-item]');
  check(items.length >= 16, `터미널 카드 ${items.length}곳`);
  check(items.every((li) => !li.hidden), '초기 전체 표시');
  check($('#terminal-count').textContent.includes(`${items.length}곳`), '초기 카운트 표시');
  check($('#terminal-empty').hidden, '초기 빈 결과 숨김');

  $('[data-region-filter="honam"]').click();
  const honam = items.filter((li) => !li.hidden);
  check(honam.length >= 5 && honam.every((li) => li.dataset.region === 'honam'), `호남 필터 ${honam.length}곳`);
  check($('[data-region-filter="honam"]').getAttribute('aria-pressed') === 'true', '호남 필터 활성 상태');
  check($('[data-region-filter="all"]').getAttribute('aria-pressed') === 'false', '전체 필터 비활성 상태');
  check(!$('[data-region-filter="all"]').classList.contains('bg-blue-700'), '이전 활성 버튼 스타일 해제');

  $('[data-type-filter="express"]').click();
  const honamExpress = items.filter((li) => !li.hidden);
  check(honamExpress.length >= 1 && honamExpress.every((li) => li.dataset.type === 'express'), `호남+고속 필터 ${honamExpress.length}곳`);

  $('[data-region-filter="all"]').click();
  check(items.filter((li) => !li.hidden).every((li) => li.dataset.type === 'express'), '전체 권역+고속 필터');
  $('[data-type-filter="all"]').click();
  check(items.every((li) => !li.hidden), '전체 필터 복원');

  const search = $('#terminal-search');
  search.value = '인천공항';
  fire(search, 'input');
  const hits = items.filter((li) => !li.hidden);
  check(hits.length >= 2 && hits.length < items.length, `행선지 검색 ${hits.length}곳`);
  check(hits.some((li) => li.id === 'cheongju') && hits.some((li) => li.id === 'iksan'), '인천공항 검색에 청주·익산 포함');
  search.value = '없는검색어zzz';
  fire(search, 'input');
  check(items.every((li) => li.hidden) && !$('#terminal-empty').hidden, '결과 없음 빈 상태 표시');
  search.value = '';
  fire(search, 'input');
  check(items.every((li) => !li.hidden), '검색 초기화 복원');

  const jeonju = $('#jeonju-intercity');
  check(jeonju && jeonju.textContent.includes('서울 남부(서울남부)'), '전주시외 카드에 서울남부 노선');
  check(jeonju && jeonju.querySelectorAll('details').length >= 5, '전주시외 전체 출발시간 펼치기');
  const suwon = $('#suwon');
  check(suwon && suwon.textContent.includes('주요 노선 시간표 수록'), '수원 카드 배지 — 주요 노선 시간표 수록');
  check(suwon && suwon.textContent.includes('공식 홈페이지에서 시간표 보기'), '카드에 「공식 홈페이지에서 시간표 보기」 버튼');
  check(suwon && suwon.textContent.includes('07:04') && suwon.textContent.includes('청주'), '수원 카드에 청주 노선 출발시각 인라인 표기');
  check(suwon && suwon.textContent.includes('2026-12-28'), '카드에 조회 기준일 표기');
  check(suwon && suwon.textContent.includes('코버스에서 조회·예매하기') && suwon.textContent.includes('버스타고에서 조회·예매하기'), '예매처 버튼 문구 통일');
  search.value = '청주';
  fire(search, 'input');
  const cjHit = $('#suwon')?.querySelector('[data-route-row].bg-amber-50');
  check(!!cjHit && cjHit.textContent.includes('청주'), '행선지 검색 시 해당 노선 행 강조');
  search.value = '';
  fire(search, 'input');
  check($$('a[href*="kobus.co.kr"]').length >= 1 && $$('a[href*="bustago.or.kr"]').length >= 1 && $$('a[href*="txbus.t-money.co.kr"]').length >= 1, '공식 예매 포털 링크 3종');
}

if (failures.length > 0) {
  console.error(`\n[smoke-dom] ${page}: ${failures.length} failed`);
  await GlobalRegistrator.unregister();
  process.exit(1);
}
console.log(`[smoke-dom] ${page}: all checks passed`);
await GlobalRegistrator.unregister();
process.exit(0);
