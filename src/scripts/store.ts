/**
 * 브라우저 localStorage 저장소 (서버 전송 없음)
 * - 즐겨찾기: hn:favorites:v1
 * - 최근 계산: hn:recent:v1
 */

export const FAVORITES_KEY = 'hn:favorites:v1';
export const RECENT_KEY = 'hn:recent:v1';

export interface FavoriteItem {
  id: string;
  title: string;
  href: string;
  description?: string;
  savedAt: string;
}

export interface RecentItem {
  id: string;
  title: string;
  href: string;
  summary?: string;
  at: string;
}

function storageAvailable(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function readList<T>(key: string): T[] {
  if (!storageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 용량 초과·차단 시 무시 */
  }
}

export function getFavorites(): FavoriteItem[] {
  return readList<FavoriteItem>(FAVORITES_KEY);
}

export function isFavorite(id: string): boolean {
  return getFavorites().some((f) => f.id === id);
}

/** 즐겨찾기 추가/제거 후 새 상태(true = 저장됨)를 반환한다. */
export function toggleFavorite(item: Omit<FavoriteItem, 'savedAt'>): boolean {
  const list = getFavorites();
  const exists = list.some((f) => f.id === item.id);
  if (exists) {
    writeList(
      FAVORITES_KEY,
      list.filter((f) => f.id !== item.id),
    );
    return false;
  }
  const next: FavoriteItem = { ...item, savedAt: new Date().toISOString() };
  writeList(FAVORITES_KEY, [next, ...list].slice(0, 30));
  return true;
}

export function removeFavorite(id: string): void {
  writeList(
    FAVORITES_KEY,
    getFavorites().filter((f) => f.id !== id),
  );
}

export function getRecent(): RecentItem[] {
  return readList<RecentItem>(RECENT_KEY);
}

/** 최근 계산 기록 — 같은 id는 최신 1건만 남기고 최대 5건 유지 */
export function addRecent(item: RecentItem): void {
  const list = getRecent().filter((r) => r.id !== item.id);
  writeList(RECENT_KEY, [item, ...list].slice(0, 5));
}

/** 날짜 표시 (YYYY-MM-DD) */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 클립보드 복사 (구형 브라우저 fallback 포함) */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback 시도 */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
