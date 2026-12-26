import { describe, expect, it } from 'vitest';
import {
  BOOKING_PORTALS,
  BUS_TERMINALS,
  BUS_TERMINALS_CHECKED_AT,
  DATA_STATUS_META,
  REGION_FILTERS,
  TYPE_FILTERS,
  countByRegion,
  countTimetableRoutes,
  type BusTerminal,
  type DataStatus,
  type Region,
  type TerminalType,
} from '../../data/busTerminals';

const VALID_REGIONS: Region[] = ['capital', 'chungcheong', 'honam', 'yeongnam', 'gangwon'];
const VALID_TYPES: TerminalType[] = ['express', 'intercity', 'combined'];
const VALID_STATUS: DataStatus[] = ['timetable', 'summary', 'portal_only'];
const TIME_RE = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isHttpUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

describe('busTerminals 데이터 — 기본 무결성', () => {
  it('확인 기준일은 2026-12-26 이다', () => {
    expect(BUS_TERMINALS_CHECKED_AT).toBe('2026-12-26');
  });

  it('공식 통합 예매·조회 포털 3곳이 있다', () => {
    expect(BOOKING_PORTALS).toHaveLength(3);
    expect(BOOKING_PORTALS.map((p) => p.id).sort()).toEqual(['bustago', 'kobus', 'txbus']);
    for (const p of BOOKING_PORTALS) {
      expect(p.name.length).toBeGreaterThan(2);
      expect(p.desc.length).toBeGreaterThan(10);
      expect(isHttpUrl(p.url)).toBe(true);
      expect(p.url.startsWith('https://')).toBe(true);
      expect(p.url).not.toMatch(/cjexpress/i);
      expect(['express', 'intercity']).toContain(p.kind);
    }
    expect(BOOKING_PORTALS.find((p) => p.id === 'kobus')?.url).toContain('kobus.co.kr');
    expect(BOOKING_PORTALS.find((p) => p.id === 'txbus')?.url).toContain('txbus.t-money.co.kr');
    expect(BOOKING_PORTALS.find((p) => p.id === 'bustago')?.url).toContain('bustago.or.kr');
  });

  it('터미널은 16곳 이상이며 ID 가 중복되지 않는다', () => {
    expect(BUS_TERMINALS.length).toBeGreaterThanOrEqual(16);
    const ids = BUS_TERMINALS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('jeonju-intercity');
    expect(ids).toContain('cheongju');
    expect(ids).toContain('iksan');
    expect(ids).toContain('gwangju');
    expect(ids).toContain('busan');
  });

  it('5개 권역이 모두 포함되어 있다', () => {
    const counts = countByRegion();
    for (const r of VALID_REGIONS) {
      expect(counts[r] ?? 0).toBeGreaterThanOrEqual(1);
    }
    expect(REGION_FILTERS.map((r) => r.value)).toEqual(['all', ...VALID_REGIONS]);
  });

  it('모든 터미널이 필수 필드와 형식을 갖춘다', () => {
    for (const t of BUS_TERMINALS) {
      expect(t.id, `${t.id}: id 형식`).toMatch(/^[a-z0-9-]+$/);
      expect(t.name.length, `${t.id}: name`).toBeGreaterThan(2);
      expect(VALID_REGIONS, `${t.id}: region`).toContain(t.region);
      expect(t.regionLabel.length, `${t.id}: regionLabel`).toBeGreaterThan(0);
      expect(VALID_TYPES, `${t.id}: type`).toContain(t.type);
      expect(t.typeLabel.length, `${t.id}: typeLabel`).toBeGreaterThan(0);
      expect(t.city.length, `${t.id}: city`).toBeGreaterThan(1);
      expect(t.address.length, `${t.id}: address`).toBeGreaterThan(5);
      expect(VALID_STATUS, `${t.id}: dataStatus`).toContain(t.dataStatus);
      expect(t.dataStatus in DATA_STATUS_META).toBe(true);
      expect(t.checkedAt, `${t.id}: checkedAt`).toMatch(DATE_RE);
      expect(t.checkedAt).toBe(BUS_TERMINALS_CHECKED_AT);
      expect(t.sourceName.length, `${t.id}: sourceName`).toBeGreaterThan(2);
      expect(isHttpUrl(t.sourceUrl), `${t.id}: sourceUrl`).toBe(true);
      expect(t.summaryNote.length, `${t.id}: summaryNote`).toBeGreaterThan(20);
      expect(Array.isArray(t.routes), `${t.id}: routes`).toBe(true);
      expect(Array.isArray(t.reservationUrls), `${t.id}: reservationUrls`).toBe(true);
      expect(t.reservationUrls.length, `${t.id}: 예매처 1개 이상`).toBeGreaterThanOrEqual(1);
      if (t.officialUrl) expect(isHttpUrl(t.officialUrl), `${t.id}: officialUrl`).toBe(true);
      if (t.timetableUrl) expect(isHttpUrl(t.timetableUrl), `${t.id}: timetableUrl`).toBe(true);
      for (const r of t.reservationUrls) {
        expect(isHttpUrl(r.url), `${t.id}: reservationUrl ${r.url}`).toBe(true);
        expect(r.label.length, `${t.id}: reservation label`).toBeGreaterThan(0);
      }
      for (const ref of t.references ?? []) {
        expect(isHttpUrl(ref.url), `${t.id}: referenceUrl ${ref.url}`).toBe(true);
        expect(ref.label.length, `${t.id}: reference label`).toBeGreaterThan(0);
      }
    }
  });

  it('CJ대한통운으로 넘어간 옛 청주고속 도메인(cjexpress)을 링크하지 않는다', () => {
    const allUrls = JSON.stringify(BUS_TERMINALS);
    expect(allUrls).not.toMatch(/cjexpress/i);
  });

  it('시간표 상태·요약 상태가 존재하고 상태 라벨이 직관적으로 정리되어 있다', () => {
    const byStatus = (s: DataStatus) => BUS_TERMINALS.filter((t) => t.dataStatus === s);
    expect(byStatus('timetable').length).toBeGreaterThanOrEqual(2);
    expect(byStatus('summary').length).toBeGreaterThanOrEqual(10);
    expect(byStatus('timetable').length + byStatus('summary').length).toBe(BUS_TERMINALS.length);
    expect(DATA_STATUS_META.timetable.label).toBe('공식 시간표 수록');
    expect(DATA_STATUS_META.summary.label).toBe('주요 노선 시간표 수록');
    expect(DATA_STATUS_META.portal_only.label).toBe('실시간 조회만 가능');
    expect(TYPE_FILTERS.map((f) => f.value)).toEqual(['all', 'combined', 'express', 'intercity']);
  });
});

describe('busTerminals 노선 데이터 — 공식 시간표 검증', () => {
  const allRoutes = BUS_TERMINALS.flatMap((t) => t.routes.map((r) => ({ terminal: t, route: r })));

  it('모든 노선은 행선지·구분·공식 출처 URL 을 가진다', () => {
    expect(allRoutes.length).toBeGreaterThan(10);
    for (const { terminal: t, route: r } of allRoutes) {
      expect(r.destination.length, `${t.id}: destination`).toBeGreaterThan(1);
      expect(['express', 'intercity'], `${t.id}: busType`).toContain(r.busType);
      expect(isHttpUrl(r.sourceUrl), `${t.id}/${r.destination}: sourceUrl`).toBe(true);
    }
  });

  it('첫차·막차·출발시각은 HH:MM 형식이며 오름차순이다', () => {
    for (const { terminal: t, route: r } of allRoutes) {
      if (r.firstBus !== undefined) expect(r.firstBus, `${t.id}/${r.destination}: firstBus`).toMatch(TIME_RE);
      if (r.lastBus !== undefined) expect(r.lastBus, `${t.id}/${r.destination}: lastBus`).toMatch(TIME_RE);
      if (r.times !== undefined) {
        expect(r.times.length, `${t.id}/${r.destination}: times 비어 있음`).toBeGreaterThan(0);
        for (const tm of r.times) expect(tm, `${t.id}/${r.destination}: time ${tm}`).toMatch(TIME_RE);
        const sorted = [...r.times].sort();
        expect(r.times, `${t.id}/${r.destination}: times 정렬`).toEqual(sorted);
        expect(new Set(r.times).size, `${t.id}/${r.destination}: times 중복`).toBe(r.times.length);
        if (r.firstBus) expect(r.times[0], `${t.id}/${r.destination}: firstBus=times[0]`).toBe(r.firstBus);
        if (r.lastBus) expect(r.times[r.times.length - 1], `${t.id}/${r.destination}: lastBus=times[last]`).toBe(r.lastBus);
      }
    }
  });

  it('공식 시간표 수록(timetable) 터미널은 출발시각 목록이 있는 노선을 가진다', () => {
    for (const t of BUS_TERMINALS.filter((x) => x.dataStatus === 'timetable')) {
      expect(t.routes.length, `${t.id}: routes`).toBeGreaterThanOrEqual(5);
      const withTimes = t.routes.filter((r) => r.times && r.times.length > 0);
      expect(withTimes.length, `${t.id}: 출발시각 노선`).toBeGreaterThanOrEqual(5);
      for (const r of withTimes) {
        expect(r.firstBus, `${t.id}/${r.destination}`).toBeDefined();
        expect(r.lastBus, `${t.id}/${r.destination}`).toBeDefined();
        expect(r.sourceUrl, `${t.id}/${r.destination}: sourceUrl`).toMatch(/^https?:\/\//);
      }
    }
  });

  it('전주시외버스터미널 공식 시간표의 대표 노선(서울남부·광주·부산서부)이 수록되어 있다', () => {
    const jeonju = BUS_TERMINALS.find((t) => t.id === 'jeonju-intercity') as BusTerminal;
    expect(jeonju.sourceUrl).toContain('jbexpress.co.kr');
    const dests = jeonju.routes.map((r) => r.destination);
    expect(dests).toContain('서울 남부(서울남부)');
    expect(dests).toContain('광주(유·스퀘어)');
    expect(dests).toContain('부산서부(사상)');
    const seoul = jeonju.routes.find((r) => r.destination === '서울 남부(서울남부)')!;
    expect(seoul.firstBus).toBe('05:45');
    expect(seoul.lastBus).toBe('21:15');
    expect(seoul.times?.length).toBe(39);
    expect(seoul.fare).toContain('19,000');
    const gwangju = jeonju.routes.find((r) => r.destination === '광주(유·스퀘어)')!;
    expect(gwangju.times).toEqual(['06:40', '09:20', '10:20', '15:55', '18:20', '19:45']);
  });

  it('청주시외버스터미널 공식 배차조회의 대표 노선(남서울·대전·인천공항)이 수록되어 있다', () => {
    const cj = BUS_TERMINALS.find((t) => t.id === 'cheongju') as BusTerminal;
    expect(cj.officialUrl).toContain('cjterminal.com');
    expect(cj.routes.length).toBeGreaterThanOrEqual(15);
    const namseoul = cj.routes.find((r) => r.destination === '서울 남부(남서울)')!;
    expect(namseoul.firstBus).toBe('06:30');
    expect(namseoul.lastBus).toBe('22:00');
    expect(namseoul.duration).toBe('1시간 30분');
    expect(namseoul.times).toHaveLength(19);
    expect(namseoul.fare).toContain('14,000');
    const daejeon = cj.routes.find((r) => r.destination === '대전')!;
    expect(daejeon.firstBus).toBe('06:20');
    expect(daejeon.lastBus).toBe('22:00');
    expect(daejeon.duration).toBe('50분');
  });

  it('포털 연결(portal_only) 터미널은 임의의 첫차·막차·출발시각을 넣지 않는다', () => {
    for (const t of BUS_TERMINALS.filter((x) => x.dataStatus === 'portal_only')) {
      for (const r of t.routes) {
        expect(r.firstBus, `${t.id}/${r.destination}: firstBus`).toBeUndefined();
        expect(r.lastBus, `${t.id}/${r.destination}: lastBus`).toBeUndefined();
        expect(r.times, `${t.id}/${r.destination}: times`).toBeUndefined();
      }
    }
  });

  it('주요 노선 시간표(summary) 터미널은 조회 기준일과 출발시각이 있는 노선을 가진다', () => {
    for (const t of BUS_TERMINALS.filter((x) => x.dataStatus === 'summary')) {
      expect(t.routes.length, `${t.id}: routes`).toBeGreaterThanOrEqual(4);
      expect(t.timetableQueryDate, `${t.id}: timetableQueryDate`).toBe('2026-12-28');
      const withTimes = t.routes.filter((r) => r.times && r.times.length > 0);
      expect(withTimes.length, `${t.id}: 출발시각 노선`).toBe(t.routes.length);
      for (const r of t.routes) {
        expect(r.firstBus, `${t.id}/${r.destination}`).toBeDefined();
        expect(r.lastBus, `${t.id}/${r.destination}`).toBeDefined();
        expect(r.sourceUrl, `${t.id}/${r.destination}: sourceUrl`).toMatch(/^https?:\/\//);
      }
    }
  });

  it('수원·성남·대전·광주·부산 등 주요 거점은 고속(코버스)과 시외(버스타고) 시간표를 함께 수록한다', () => {
    const find = (id: string) => BUS_TERMINALS.find((t) => t.id === id) as BusTerminal;
    for (const id of ['suwon', 'seongnam', 'daejeon', 'gwangju', 'busan', 'dongdaegu', 'wonju']) {
      const t = find(id);
      expect(t.routes.some((r) => r.busType === 'express'), `${id}: 고속 노선`).toBe(true);
      expect(t.routes.some((r) => r.busType === 'intercity'), `${id}: 시외 노선`).toBe(true);
    }
    const suwon = find('suwon');
    expect(suwon.routes.find((r) => r.destination === '청주')?.firstBus).toBe('07:04');
    expect(suwon.routes.find((r) => r.destination === '광주(유·스퀘어)')?.duration).toContain('3시간 5분');
    const busan = find('busan');
    expect(busan.routes.find((r) => r.destination === '서울경부(고속터미널)')?.times?.length).toBe(33);
    const changwon = find('changwon');
    expect(changwon.routes.length).toBeGreaterThanOrEqual(4);
    expect(changwon.routes.every((r) => r.busType === 'express')).toBe(true);
    const jeonjuExpress = find('jeonju-express');
    expect(jeonjuExpress.routes.length).toBeGreaterThanOrEqual(5);
    expect(jeonjuExpress.routes.every((r) => r.busType === 'express')).toBe(true);
  });

  it('익산은 시외·고속 통합 터미널로 표기하고 고속터미널 별도 운영으로 적지 않는다', () => {
    const iksan = BUS_TERMINALS.find((t) => t.id === 'iksan')!;
    expect(iksan.type).toBe('combined');
    expect(iksan.name).toContain('통합');
    expect(iksan.summaryNote).toContain('2023-01-01');
    expect(iksan.summaryNote).toContain('폐업');
    expect(iksan.routes.find((r) => r.destination === '인천공항 T1·T2')?.times).toHaveLength(17);
  });

  it('시간표가 수록된 노선 수가 집계된다', () => {
    expect(countTimetableRoutes()).toBeGreaterThanOrEqual(150);
    const cheongju = BUS_TERMINALS.find((t) => t.id === 'cheongju')!;
    expect(cheongju.routes.every((r) => (r.times?.length ?? 0) > 0)).toBe(true);
  });
});
