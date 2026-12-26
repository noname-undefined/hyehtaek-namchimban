# 혜택나침반 — 2027 양육지원금·생애 혜택 계산 허브

2027년 양육지원급여(아이맞이지원금·아동기본수당)와 프리랜서 원천징수 2.2% 등 달라지는 제도를 **브라우저 안에서만 계산**하는 100% 정적 사이트입니다.

- **운영비 0원 구조**: 서버·DB·유료 API 없음. Cloudflare Pages(정적 요청 무제한·무료) 또는 GitHub Pages에 정적 파일만 배포합니다.
- **개인정보 최소화**: 입력값을 서버로 보내지 않습니다. 즐겨찾기·최근 계산만 브라우저 `localStorage`에 저장합니다.
- **정책 정확성**: 모든 수치에 `확정 / 법 개정·시행령 대기 / 지자체·세부기준 미발표` 배지, 출처 URL, 확인일(`2026-12-25`)을 표시합니다. 확인되지 않은 지자체 금액·우대지역 목록은 지어내지 않습니다.

## 기술 스택

| 구분 | 선택 |
|---|---|
| 프레임워크 | Astro 7 (`output: 'static'`), TypeScript |
| 스타일 | Tailwind CSS v4 (`@tailwindcss/vite`) — 한국어 시스템 폰트 스택(외부 폰트 요청 없음) |
| 인터랙션 | 바닐라 TypeScript 스크립트(계산기·필터·즐겨찾기) — 차트는 순수 CSS 막대 |
| 계산 로직 | `src/lib/childBenefit.ts`, `src/lib/withholding.ts` (DOM 무관 순수 함수) |
| 테스트 | Vitest 단위 테스트 + happy-dom DOM 스모크 테스트(`scripts/smoke-dom.mjs`) + 산출물 검증(`scripts/check-dist.mjs`) |
| SEO | 페이지별 title·description·canonical·OG, JSON-LD(WebSite/WebApplication/FAQPage/Article/BreadcrumbList), `@astrojs/sitemap`, `robots.txt` |
| 호스팅 | GitHub Pages(현재 주 배포: `https://noname-undefined.github.io/hyehtaek-namchimban/`) · Cloudflare Pages(상업·광고 전환 시 `deploy.yml`) |

## 빠른 시작

> 요구 사항: **Node.js 22.23.4 이상** (Astro 7 요구). `.nvmrc`는 24로 맞춰 두었습니다. npm 9.6.5 이상.

```bash
npm install          # 의존성 설치
npm run dev          # 로컬 개발 서버 (http://localhost:4321/hyehtaek-namchimban/ — 기본 서브패스, 루트로 보려면 BASE_PATH=/ npm run dev)
npm run build        # 프로덕션 정적 빌드 → dist/
npm run preview      # 빌드 결과 미리보기
```

### 테스트·검증

```bash
npm test             # Vitest 단위 테스트 (계산 로직 경계 사례 38건)
npm run build        # 정적 빌드 (dist/)
npm run test:dom     # 빌드된 HTML + 번들 스크립트를 happy-dom에서 실행해 화면 동작 검증 (build 후 실행)
npm run check:dist   # sitemap/robots/_headers/각 페이지 메타·JSON-LD·내부 링크 검증 (build 후 실행)
npm run verify       # 위 4단계를 순서대로 한 번에
```

`scripts/smoke-dom.mjs`는 실제 `dist/` HTML과 `/_astro/*.js` 번들을 happy-dom에 올려 계산기 입력 변경, 결과 렌더링, 1~6월생 정산, 쌍둥이 합산, URL 쿼리 갱신, 즐겨찾기 localStorage, 필터·검색을 확인합니다. `SITE_URL`·`BASE_PATH` 환경변수로 서브패스/루트 배포를 각각 검증합니다(기본값은 GitHub Pages 서브패스).

## 디렉터리 구조

```
web-project/site/
├─ astro.config.ts              # site URL은 src/config/site.ts에서 가져옴, sitemap·tailwind 플러그인
├─ wrangler.toml                # Cloudflare Pages 프로젝트 설정(선택)
├─ public/
│  ├─ _headers                  # 보안 헤더(X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP)
│  ├─ favicon.svg · og-image.png
├─ scripts/
│  ├─ smoke-dom.mjs             # DOM 스모크 테스트 (dist 대상)
│  └─ check-dist.mjs            # 산출물·SEO 검증
├─ src/
│  ├─ config/site.ts            # ★ 도메인·사이트명·분석 ID·검색 인증 메타 단일 관리
│  ├─ data/
│  │  ├─ childBenefit.ts        # 2027 양육지원급여 정책 상수
│  │  ├─ policies.ts            # 2027 달라지는 제도 카드·출처·변경 로그
│  │  └─ guides.ts              # 가이드 8편 콘텐츠(본문 HTML·FAQ·출처)
│  ├─ lib/
│  │  ├─ childBenefit.ts        # 양육지원금 계산 순수 함수 (+ __tests__)
│  │  ├─ withholding.ts         # 원천징수 계산 순수 함수 (+ __tests__)
│  │  ├─ seo.ts                 # JSON-LD 빌더
│  ├─ scripts/store.ts          # localStorage(즐겨찾기·최근 계산)·클립보드 유틸
│  ├─ layouts/BaseLayout.astro  # 공통 head(SEO·OG·JSON-LD·분석·인증 메타)·헤더·푸터
│  ├─ components/               # StatusBadge, Breadcrumbs, FaqSection, Header, Footer
│  ├─ styles/global.css         # Tailwind + 본문(prose)·인쇄·접근성 스타일
│  └─ pages/
│     ├─ index.astro                          # 메인 허브 (도구 카드·필터·검색·즐겨찾기·최근 계산·하이라이트)
│     ├─ calculator/child-benefit/index.astro # 2027 양육지원금 계산기
│     ├─ calculator/2027-withholding/index.astro # 2027 원천징수 2.2% vs 3.3% 계산기
│     ├─ 2027-changes/index.astro             # 2027 달라지는 숫자 대시보드 (확정/대기 필터)
│     ├─ guides/index.astro, guides/[slug].astro # 가이드 목록·상세 (Article+FAQPage JSON-LD)
│     ├─ about/ privacy/ terms/ sources/ contact/
│     ├─ 404.astro · robots.txt.ts
├─ .github/workflows/deploy.yml # 테스트·빌드·Cloudflare Pages 배포(시크릿 없으면 배포만 스킵)
├─ .github/workflows/pages.yml  # GitHub Pages 배포(main 푸시 시 자동 — 현재 주 배포)
```

## 도메인·배포 경로 변경 (환경변수 2개)

모든 canonical·OG·sitemap·robots·JSON-LD URL과 내부 링크는 `astro.config.ts`가 정하는 `SITE_URL`·`BASE_PATH`에서 파생됩니다.

| 환경변수 | 기본값 | 의미 |
|---|---|---|
| `SITE_URL` | `https://noname-undefined.github.io` | 배포 도메인(origin, 끝 슬래시 없이) |
| `BASE_PATH` | `/hyehtaek-namchimban` | 사이트가 놓이는 서브패스. 루트 배포면 `/` 또는 빈 문자열 |

- **현재 GitHub Pages 프로젝트 사이트**(`https://noname-undefined.github.io/hyehtaek-namchimban/`)는 기본값 그대로입니다. `pages.yml`이 같은 값을 env로 명시합니다.
- **Cloudflare Pages·커스텀 도메인 루트 배포**는 `SITE_URL=https://hyehtaek-namchimban.pages.dev BASE_PATH=/ npm run build` 처럼 빌드하면 됩니다(`deploy.yml`에 동일 env 설정됨).
- 내부 링크는 `src/config/site.ts`의 `href('/경로/')` 헬퍼로 감싸 서브패스에서도 깨지지 않습니다. 새 링크를 추가할 때도 `href="/..."` 대신 `href={href('/...')}`를 쓰세요.
- 가이드 본문 HTML(`src/data/guides.ts`)의 내부 링크는 렌더링 시 `withBaseHtml()`이 자동으로 접두 경로를 붙입니다.
- `scripts/check-dist.mjs`·`scripts/smoke-dom.mjs`도 같은 환경변수를 읽으므로 `npm run verify`는 두 배포 형태 모두 검증합니다.

예: 커스텀 도메인 `https://hyehtaek.kr`로 바꾸면

1. 빌드 환경변수를 `SITE_URL=https://hyehtaek.kr`, `BASE_PATH=/`로 지정(또는 `astro.config.ts` 기본값 수정)
2. Cloudflare Pages 프로젝트 → Custom domains에서 도메인 연결(DNS 안내 자동)
3. `npm run build`로 `dist/robots.txt`, `sitemap-index.xml`, 각 페이지 canonical이 새 도메인으로 바뀌는지 확인
4. Google Search Console·네이버 서치어드바이저에 새 주소를 등록하고 사이트맵(`/sitemap-index.xml`) 제출

> GitHub Pages에서 커스텀 도메인을 쓸 때는 `public/CNAME` 파일에 도메인을 적고 `BASE_PATH=/`(루트)와 `SITE_URL`도 함께 바꾸세요.

## 분석 도구·검색엔진 인증 연결

`src/config/site.ts`의 값을 채우면 해당 메타·스크립트가 **자동으로 활성화**되고, 빈 문자열이면 아무것도 출력되지 않습니다.

```ts
analytics: {
  ga4MeasurementId: '',              // 예: 'G-XXXXXXXXXX' → gtag 스크립트 출력
  cloudflareWebAnalyticsToken: '',   // Cloudflare Web Analytics 비콘 토큰 (쿠키 없음)
},
verification: {
  googleSearchConsole: '',           // <meta name="google-site-verification">
  naverSearchAdvisor: '',            // <meta name="naver-site-verification">
  bingWebmaster: '',                 // <meta name="msvalidate.01">
},
```

- GA4를 켜면 쿠키(`_ga`)가 사용됩니다. `public/_headers`의 CSP는 GA4(`googletagmanager.com`, `google-analytics.com`)와 Cloudflare Web Analytics(`static.cloudflareinsights.com`, `cloudflareinsights.com`)를 이미 허용하고 있습니다.
- 광고(AdSense 등) 스크립트를 추가할 때는 CSP `script-src`·`connect-src`에 해당 도메인을 추가하고, `src/pages/privacy/index.astro`의 3~4항(쿠키·광고 안내)을 먼저 갱신하세요.
- `contactEmail`에 주소를 넣으면 `/contact/`에 `mailto:` 링크가 표시되고, `githubIssuesUrl`(현재 `https://github.com/noname-undefined/hyehtaek-namchimban/issues`)에 주소를 넣으면 GitHub 이슈 링크가 표시됩니다. 현재 `contactEmail`은 비워 둔 상태입니다.

## 무료 배포

### 1) GitHub Pages — 현재 주 배포 (무료, HTTPS 자동, 서브패스 `/hyehtaek-namchimban`)

1. 저장소 `noname-undefined/hyehtaek-namchimban` → Settings → Pages → Build and deployment → **Source: GitHub Actions**
2. `main` 브랜치에 푸시하면 `.github/workflows/pages.yml`이 테스트 → 빌드 → DOM 스모크 → 산출물 검증 → Pages 배포를 자동 실행합니다(Actions 탭에서 수동 실행도 가능).
3. 배포 주소: `https://noname-undefined.github.io/hyehtaek-namchimban/`
4. Pages가 아직 꺼져 있으면 워크플로의 `configure-pages`(`enablement: true`)가 활성화를 시도합니다.

> GitHub Pages 약관은 온라인 사업·주로 상업적 거래 목적의 무료 호스팅 사용을 금지합니다. 광고 수익화 전에는 아래 Cloudflare Pages + 커스텀 도메인으로 옮기세요.

### 2) Cloudflare Pages — 상업·광고 전환 시 (정적 요청 무제한 무료, 루트 도메인)

**방법 A — 대시보드 Git 연동 (가장 간단)**

1. Cloudflare 대시보드 → **Workers & Pages → Create → Pages → Connect to Git** → `noname-undefined/hyehtaek-namchimban` 선택.
2. 빌드 설정
   - Framework preset: `Astro`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: 저장소 루트(이 `site` 폴더가 저장소 루트입니다)
   - 환경 변수: `NODE_VERSION=24`, `SITE_URL=https://hyehtaek-namchimban.pages.dev`, `BASE_PATH=/`
3. 배포 후 기본 주소 `https://hyehtaek-namchimban.pages.dev`가 나오면 그 주소로 검색엔진·sitemap을 다시 제출합니다.
4. 프로젝트 → Custom domains에서 원하는 도메인을 연결할 수 있습니다.

**방법 B — GitHub Actions + Wrangler (저장소 Secret 사용)**

1. Cloudflare에서 API Token 생성(권한: `Cloudflare Pages: Edit`)과 Account ID를 확인합니다.
2. GitHub 저장소 → Settings → Secrets and variables → Actions에 추가
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. `main` 브랜치에 푸시하면 `.github/workflows/deploy.yml`이 테스트 → 빌드(루트 경로 env로) → DOM 스모크 → 산출물 검증 → `wrangler pages deploy dist --project-name=hyehtaek-namchimban --branch=main` 순으로 실행합니다. 시크릿이 없으면 배포 단계만 건너뜁니다.
4. 프로젝트 이름을 바꾸면 `wrangler.toml`의 `name`과 워크플로의 `--project-name`을 함께 바꾸세요.

**방법 C — 로컬에서 수동 배포**

```bash
SITE_URL=https://hyehtaek-namchimban.pages.dev BASE_PATH=/ npm run build
npx wrangler pages deploy dist --project-name=hyehtaek-namchimban
```

> 2026년 Cloudflare는 새 프로젝트에 Workers Static Assets를 권장하기도 합니다. Pages와 동일하게 정적 요청 무료·`_headers` 지원이므로, 대시보드에서 Workers로 만들더라도 빌드 명령·출력 폴더(`dist`)는 같습니다.

### 배포 후 검색 등록

1. Google Search Console → **URL 접두사 속성** `https://<도메인>/` 추가 → HTML 태그 값을 `site.ts`의 `verification.googleSearchConsole`에 넣고 재배포 → `sitemap-index.xml` 제출
2. 네이버 서치어드바이저 → 사이트 추가(호스트 단위) → HTML 태그 값을 `verification.naverSearchAdvisor`에 → 사이트맵 제출
3. (선택) Bing Webmaster Tools → `verification.bingWebmaster`

## 정책 데이터 업데이트 방법

정책이 바뀌거나 새 공고가 나오면:

1. **수치·상태 수정**
   - 양육지원급여: `src/data/childBenefit.ts` (금액·상수·상태 메모) + 필요 시 `src/lib/childBenefit.ts` 로직
   - 2027 변경 카드: `src/data/policies.ts`의 `CHANGES_2027` 항목(`value`, `status`, `statusNote`, `sourceUrl`, `checkedAt`)
   - 가이드 본문: `src/data/guides.ts`
2. **확인일 갱신**: `src/config/site.ts`의 `checkedAt`(사이트 곳곳 표시)과 각 데이터의 `checkedAt`
3. **변경 로그 기록**: `src/data/policies.ts`의 `POLICY_LOG` 맨 위에 `{ date, title, description }` 추가
4. **테스트 갱신**: 금액이 바뀌면 `src/lib/__tests__/`의 기대값을 근거와 함께 수정
5. `npm run verify` 실행 → 통과하면 커밋·푸시(자동 배포)

### 상태 배지 기준

| status | 표시 | 의미 |
|---|---|---|
| `confirmed` | 확정 | 공식 고시·법률·의결·공포 등으로 확인 |
| `pending` | 법 개정·시행령 대기 | 정부안·예산·국회 통과 단계로 법 개정·시행령·공포가 남음 |
| `unpublished` | 지자체·세부기준 미발표 | 최종 목록·세부 기준·지급일 등 미발표 |

## 계산 로직 요약

### 2027 양육지원금 (`src/lib/childBenefit.ts`)

- **아이맞이지원금**: 첫째 1,000만 / 둘째 1,200만 / 셋째 이상 1,500만원, 우대지역 +500만원. 4회 균등 분할.
  - 지급 시점은 정확한 지급일이 발표되지 않아 「출생 월·3개월·6개월·9개월 후」로 예시 배치(복지부 1월생 예시: 상반기 250만×2회와 일치).
- **아동기본수당**: 13세 미만 월 20만원(우대지역 30만원) × 156개월 + 0~1세 가정양육 가산 월 30만원 × 24개월. 기본금액은 절반 현금·절반 지역사랑상품권 등.
- **1~6월생 소급 정산**: 복지부 예시(1월생·첫째·가정양육·기본지역) 구조만 출생월에 적용한 참고 추정.
  - 1월생: 기존 급여(첫만남이용권 200만 + 부모급여 월 100만×6 = 800만) vs 상반기 아이맞이지원금 500만 → 300만 하반기 차감.
  - 둘째 이상·어린이집·우대지역·쌍둥이는 확인된 예시가 없어 차감액을 계산하지 않음.
- **현행 대비 증감**: 복지부 비교 수치가 있는「기본지역·첫째·가정보육·2027년생」조건에서만 3,560만 → 4,840만(+1,280만) 표시.
- **쌍둥이**: 출생 순서대로 다음 순위 부여(첫째 출산 쌍둥이 → 첫째+둘째) 가정.
- **경계값**: 2026-12-31 이전 출생아는 비대상, 2027-01-01부터 대상, 2028년 이후는 2027년 제도 유지 가정으로 계산하고 assumedFutureYear=true 표시.

### 2027 원천징수 (`src/lib/withholding.ts`)

- 2026년: 소득세 3% + 지방소득세 0.3% = 3.3% / 2027-01-01 지급분: 소득세 2% + 지방소득세 0.2% = 2.2%
- 소득세 = 세전 금액×세율 원 미만 절사, 지방소득세 = 소득세×10% 원 미만 절사(실제 원천징수와 1원 이내 차이 가능)
- 예외 직종(3.3% 유지): 의료보건·보험모집인·방문판매·음료품 계약배달
- 월/연 기간 입력 모두 지원하며 월·연 실수령액과 차액을 함께 표시

## 개인정보·법적 페이지

- `/privacy/` 개인정보처리방침 — 서버 저장 없음, localStorage 항목, 분석·광고 적용 시 안내
- `/terms/` 이용약관 — 계산 결과 참고용·면책, 최종 금액은 복지로·행정복지센터
- `/sources/` 기준·출처 — 전체 정책 데이터 표, 확정/미확정 구분, 정책 변경 로그
- `/about/` 서비스 소개
- `/contact/` 문의·오류 제보 — 브라우저에서 제보 양식을 만들어 복사, 이메일(mailto)·GitHub 이슈 안내(서버 없음)

## 배포 전 최종 체크리스트

- [ ] `npm run verify` 통과 (단위 테스트 → 빌드 → DOM 스모크 → 산출물·SEO 검증) — GitHub Pages(서브패스) 기본값과 `SITE_URL=... BASE_PATH=/` 루트 형태 모두
- [ ] 빌드 환경변수(`SITE_URL`·`BASE_PATH`)가 실제 배포 주소와 일치하는지 확인
- [ ] `contactEmail` 또는 `githubIssuesUrl` 중 하나는 채워 제보 경로를 제공
- [ ] `dist/`에 `sitemap-index.xml`, `sitemap-0.xml`, `robots.txt`, `_headers`, `favicon.svg`, `og-image.png`, 각 페이지 `index.html` 존재
- [ ] 배포 후 `https://<도메인>/robots.txt`, `/sitemap-index.xml` 응답 확인
- [ ] 배포 후 GSC·네이버 서치어드바이저에 사이트맵 제출
- [ ] 분석 도구를 켰다면 `/privacy/`의 해당 항목과 `_headers` CSP를 함께 갱신
- [ ] 정책 데이터 확인일(`checkedAt`)이 최신인지 확인

## 근거 문서

- `web-project/01-market-research.md` — 시장조사·확인된 제도 수치·출처 목록 (기준일 2026-12-25)
- `web-project/02-item-evaluation.md` — 아이템 평가·최종 선정(혜택나침반)·브랜드·기술 스택
