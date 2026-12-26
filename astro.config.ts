import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 배포 대상은 환경변수 두 개로 정한다.
//  - 기본값: GitHub Pages 프로젝트 사이트 (https://noname-undefined.github.io/hyehtaek-namchimban)
//  - Cloudflare Pages 루트 배포: SITE_URL=https://hyehtaek-namchimban.pages.dev BASE_PATH=/
//  - 커스텀 도메인 루트 배포: SITE_URL=https://example.kr BASE_PATH=/
//  - src/config/site.ts 는 여기서 정한 site·base 값을 import.meta.env 로 그대로 읽는다.
const DEFAULT_SITE_ORIGIN = 'https://noname-undefined.github.io';
const DEFAULT_BASE_PATH = '/hyehtaek-namchimban';

export function normalizeBasePath(raw: string | undefined): string {
  const trimmed = (raw ?? '').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

const siteOrigin = (process.env.SITE_URL || DEFAULT_SITE_ORIGIN).replace(/\/+$/, '');
const basePath = normalizeBasePath(
  process.env.BASE_PATH === undefined ? DEFAULT_BASE_PATH : process.env.BASE_PATH,
);

// https://astro.build/config
export default defineConfig({
  // 도메인은 위 환경변수(기본값은 src/config/site.ts 의 주석 참고)로만 정한다.
  site: siteOrigin,
  base: basePath || '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
