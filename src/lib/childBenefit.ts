/**
 * 2027 양육지원급여 계산 로직 (순수 TypeScript, DOM 의존 없음)
 *
 * 근거: web-project/01-market-research.md 3-3 (확인일 2026-12-25) 및 src/data/childBenefit.ts
 * - 아이맞이지원금: 첫째 1,000만 / 둘째 1,200만 / 셋째 이상 1,500만, 우대지역 +500만, 출생 후 1년간 분기 4회 현금
 * - 아동기본수당: 13세 미만 월 20만(우대 30만), 0~1세 가정양육 가산 월 30만, 156개월
 * - 2027-01-01 이후 출생아부터(7월 시행 전 기존 급여 수령 후 차액 정산)
 */
import { CHILD_BENEFIT_2027 as P } from '../data/childBenefit';

export type ChildOrder = 1 | 2 | 3;
export type RegionType = 'general' | 'priority';
export type CareType = 'home' | 'institution';

export interface ChildBenefitInput {
  /** 출생(예정)일 YYYY-MM-DD */
  birthDate: string;
  /** 1 = 첫째, 2 = 둘째, 3 = 셋째 이상 */
  childOrder: ChildOrder;
  region: RegionType;
  care: CareType;
  /** 쌍둥이·다태아(2명 동시 출생) 여부 */
  twins?: boolean;
}

export interface NormalizedInput {
  birthDate: string;
  birthYear: number;
  birthMonth: number;
  childOrder: ChildOrder;
  region: RegionType;
  care: CareType;
  twins: boolean;
}

export interface Installment {
  /** 1~4회차 */
  index: number;
  /** 출생 월로부터 개월 수 (0, 3, 6, 9) */
  monthOffset: number;
  /** YYYY-MM */
  yearMonth: string;
  amount: number;
}

export interface ChildResult {
  key: 'a' | 'b';
  label: string;
  order: ChildOrder;
  orderLabel: string;
  welcome: {
    base: number;
    priorityAdd: number;
    total: number;
    perInstallment: number;
    installments: Installment[];
  };
  allowance: {
    monthlyBase: number;
    monthlyAddOn: number;
    /** 가산이 적용되는 첫 24개월(가정양육)의 월액 */
    monthlyInitial: number;
    /** 가산 종료 후 월액 */
    monthlyStandard: number;
    /** 기본금액 중 현금·지역사랑상품권 각각의 월 몫(절반씩) */
    monthlyBaseCash: number;
    monthlyBaseVoucher: number;
    monthsTotal: number;
    addOnMonths: number;
    totalBase: number;
    totalAddOn: number;
    total: number;
    startYearMonth: string;
    endYearMonth: string;
  };
  lifetimeTotal: number;
}

export interface YearlyRow {
  year: number;
  welcome: number;
  allowance: number;
  total: number;
  cumulative: number;
}

export interface SettlementInfo {
  /** 2027년 1~6월생 여부 — 소급·차액 정산 안내 표시 대상 */
  applies: boolean;
  birthMonth?: number;
  /** 출생 월부터 2027년 6월까지 개월 수 */
  h1Months?: number;
  /** 상반기에 배치되는 아이맞이지원금 회차 수 */
  h1NewInstallments?: number;
  /** 상반기 아이맞이지원금 몫 */
  h1NewAmount?: number;
  /** 복지부 예시 구조를 적용할 수 있는 조건(첫째·가정보육·일반지역·단태아) */
  numeric?: boolean;
  /** 상반기 기존 급여 수령분(첫만남이용권 200만 + 부모급여 월 100만) */
  existingH1Amount?: number;
  /** 하반기 아이맞이지원금에서 차감될 초과분 */
  excessDeduction?: number;
  notes: string[];
}

export interface ComparisonInfo {
  available: boolean;
  currentTotal?: number;
  newTotal?: number;
  diff?: number;
  scope?: string;
  note: string;
}

export interface ChildBenefitResult {
  eligible: boolean;
  ineligibleReason?: 'before-2027';
  /** 2028년 이후 출생(예정)아 — 2027 제도가 유지된다고 가정한 참고 계산 */
  assumedFutureYear: boolean;
  input: NormalizedInput;
  children: ChildResult[];
  welcomeTotal: number;
  allowanceTotal: number;
  lifetimeTotal: number;
  /** 달력 연도별 현금흐름 (출생 연도 ~ 만 13세 전월이 속한 연도) */
  yearly: YearlyRow[];
  settlement: SettlementInfo;
  comparison: ComparisonInfo;
}

export const ORDER_LABELS: Record<ChildOrder, string> = {
  1: '첫째',
  2: '둘째',
  3: '셋째 이상',
};

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseBirthDate(birthDate: string): { year: number; month: number; day: number } {
  const m = DATE_RE.exec(birthDate);
  if (!m) {
    throw new RangeError(`birthDate must be YYYY-MM-DD (received: ${String(birthDate)})`);
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  // 실제 달력에 존재하는 날짜인지 검증 (UTC 기준)
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    throw new RangeError(`birthDate is not a valid calendar date: ${birthDate}`);
  }
  return { year, month, day };
}

function yearMonthFromIndex(monthIndex: number): string {
  const y = Math.floor(monthIndex / 12);
  const m = (monthIndex % 12) + 1;
  return `${y}-${String(m).padStart(2, '0')}`;
}

function nextOrder(order: ChildOrder): ChildOrder {
  return Math.min(3, order + 1) as ChildOrder;
}

function buildChild(
  key: 'a' | 'b',
  label: string,
  order: ChildOrder,
  input: NormalizedInput,
): ChildResult {
  const startIndex = input.birthYear * 12 + (input.birthMonth - 1);

  // ── 아이맞이지원금 ────────────────────────────────────────────────
  const base = P.welcomeGrant.amounts[order];
  const priorityAdd = input.region === 'priority' ? P.welcomeGrant.priorityAdd : 0;
  const total = base + priorityAdd;
  const perInstallment = Math.floor(total / P.welcomeGrant.installments);
  const installments: Installment[] = P.welcomeGrant.installmentMonthOffsets.map((offset, i) => ({
    index: i + 1,
    monthOffset: offset,
    yearMonth: yearMonthFromIndex(startIndex + offset),
    amount: perInstallment,
  }));

  // ── 아동기본수당 ──────────────────────────────────────────────────
  const monthlyBase =
    input.region === 'priority' ? P.childAllowance.monthlyPriority : P.childAllowance.monthlyBase;
  const monthlyAddOn = input.care === 'home' ? P.childAllowance.homeCareAddOn : 0;
  const addOnMonths = input.care === 'home' ? P.childAllowance.homeCareAddOnMonths : 0;
  const monthsTotal = P.childAllowance.totalMonths;
  const totalBase = monthlyBase * monthsTotal;
  const totalAddOn = monthlyAddOn * addOnMonths;
  const allowanceTotal = totalBase + totalAddOn;

  const allowance = {
    monthlyBase,
    monthlyAddOn,
    monthlyInitial: monthlyBase + monthlyAddOn,
    monthlyStandard: monthlyBase,
    monthlyBaseCash: monthlyBase * P.childAllowance.cashShareOfBase,
    monthlyBaseVoucher: monthlyBase * (1 - P.childAllowance.cashShareOfBase),
    monthsTotal,
    addOnMonths,
    totalBase,
    totalAddOn,
    total: allowanceTotal,
    startYearMonth: yearMonthFromIndex(startIndex),
    endYearMonth: yearMonthFromIndex(startIndex + monthsTotal - 1),
  };

  return {
    key,
    label,
    order,
    orderLabel: ORDER_LABELS[order],
    welcome: { base, priorityAdd, total, perInstallment, installments },
    allowance,
    lifetimeTotal: total + allowanceTotal,
  };
}

function buildYearly(children: ChildResult[], input: NormalizedInput): YearlyRow[] {
  const startIndex = input.birthYear * 12 + (input.birthMonth - 1);
  const perYear = new Map<number, { welcome: number; allowance: number }>();

  for (const child of children) {
    const installmentByMonth = new Map<number, number>();
    for (const ins of child.welcome.installments) {
      installmentByMonth.set(startIndex + ins.monthOffset, ins.amount);
    }
    for (let i = 0; i < child.allowance.monthsTotal; i++) {
      const idx = startIndex + i;
      const year = Math.floor(idx / 12);
      const bucket = perYear.get(year) ?? { welcome: 0, allowance: 0 };
      bucket.welcome += installmentByMonth.get(idx) ?? 0;
      const isAddOnMonth = input.care === 'home' && i < child.allowance.addOnMonths;
      bucket.allowance += child.allowance.monthlyBase + (isAddOnMonth ? child.allowance.monthlyAddOn : 0);
      perYear.set(year, bucket);
    }
  }

  const years = [...perYear.keys()].sort((a, b) => a - b);
  let cumulative = 0;
  return years.map((year) => {
    const b = perYear.get(year)!;
    const total = b.welcome + b.allowance;
    cumulative += total;
    return { year, welcome: b.welcome, allowance: b.allowance, total, cumulative };
  });
}

function buildSettlement(children: ChildResult[], input: NormalizedInput): SettlementInfo {
  const { birthYear, birthMonth, care, region, twins, childOrder } = input;

  if (birthYear < 2027) {
    return {
      applies: false,
      notes: [
        '2027-01-01 이전 출생아는 이번 개편(아이맞이지원금·아동기본수당)의 소급 적용 대상이 아닙니다. 기존 제도가 유지됩니다.',
      ],
    };
  }

  if (birthYear > 2027 || birthMonth > 6) {
    return {
      applies: false,
      notes: [
        birthYear > 2027
          ? '2028년 이후 출생아는 시행 후 출생으로, 2027년 제도가 그대로 유지된다고 가정한 참고 계산입니다.'
          : '2027년 7월 이후 출생아는 제도 시행 후 출생이므로 상반기 기존 급여와의 차액 정산 대상이 아닙니다(2027년 제도가 유지된다고 가정).',
      ],
    };
  }

  // 2027년 1~6월생
  const h1Months = 7 - birthMonth; // 1월 → 6, 6월 → 1
  const offsetsInH1 = P.welcomeGrant.installmentMonthOffsets.filter((off) => birthMonth + off <= 6);
  const h1NewInstallments = offsetsInH1.length * children.length;
  const h1NewAmount = offsetsInH1.reduce(
    (sum, off) => sum + children.reduce((s, c) => s + (c.welcome.installments.find((i) => i.monthOffset === off)?.amount ?? 0), 0),
    0,
  );

  const notes: string[] = [
    '제도 시행일은 2027-07-01이지만, 2027-01-01 출생아부터 소급 적용됩니다. 1~6월 출생아는 6월까지 기존 급여(첫만남이용권·부모급여·아동수당)를 받고 7월 이후 차액을 정산합니다.',
    '상반기에 이미 받은 기존 급여가 개편 기준 상반기 아이맞이지원금 몫보다 많으면 그 초과분을 하반기 아이맞이지원금에서 차감합니다.',
    '아동기본수당은 1~6월분 차액을 7월에 일괄 지급합니다(차액 = 아동기본수당 − 상반기 수령한 기존 아동수당, 정확한 금액은 기존 급여 수령액에 따라 달라짐).',
    '정확한 지급일·세부 정산 기준은 아직 발표되지 않았습니다(2026-12-25 기준).',
  ];

  const canComputeExample = !twins && childOrder === 1 && care === 'home' && region === 'general';
  if (!canComputeExample) {
    notes.unshift(
      '확인된 복지부 정산 예시는 "1월생·첫째·가정양육·기본지역" 조건뿐입니다. 현재 조건(출생순위·보육형태·우대지역·다태아 중 하나 이상)의 정확한 정산액은 세부 기준이 발표되기 전까지 계산하지 않습니다.',
    );
    return { applies: true, birthMonth, h1Months, h1NewInstallments, h1NewAmount, numeric: false, notes };
  }

  const existingH1Amount =
    P.retroExample.firstMeetingVoucherFirstChild + P.retroExample.parentalBenefit0PerMonth * h1Months;
  const excessDeduction = Math.max(0, existingH1Amount - h1NewAmount);

  notes.unshift(
    '아래 수치는 복지부가 제시한 "1월생·첫째·가정양육" 예시(첫만남이용권 200만원 + 부모급여 600만원 = 800만원 vs 상반기 아이맞이지원금 500만원 → 300만원 차감)와 같은 구조를 출생월에 맞춰 적용한 참고 추정치입니다. 부모급여는 0세 월 100만원 기준입니다.',
  );

  return {
    applies: true,
    birthMonth,
    h1Months,
    h1NewInstallments,
    h1NewAmount,
    numeric: true,
    existingH1Amount,
    excessDeduction,
    notes,
  };
}

function buildComparison(result: Pick<ChildBenefitResult, 'children' | 'lifetimeTotal' | 'input' | 'eligible'>): ComparisonInfo {
  const { input, eligible, children, lifetimeTotal } = result;
  if (!eligible || children.length === 0) {
    return { available: false, note: '2027-01-01 이후 출생(예정)아가 아니어서 개편안 비교 대상이 아닙니다.' };
  }
  const matchesBaseline =
    !input.twins &&
    input.childOrder === 1 &&
    input.region === 'general' &&
    input.care === 'home' &&
    input.birthYear === 2027;
  if (matchesBaseline) {
    return {
      available: true,
      currentTotal: P.comparison.currentTotal,
      newTotal: lifetimeTotal,
      diff: lifetimeTotal - P.comparison.currentTotal,
      scope: P.comparison.scope,
      note: P.comparison.note,
    };
  }
  return {
    available: false,
    newTotal: lifetimeTotal,
    note: `현행(개편 전) 총액은 복지부가 제시한 "${P.comparison.scope}" 기준(${Math.round(P.comparison.currentTotal / 10_000).toLocaleString('ko-KR')}만원)만 확인됐습니다. 현재 조건의 현행 총액은 확인되지 않아 증감을 표시하지 않습니다. 개편 후 금액은 위 계산 결과를 참고하세요.`,
  };
}

/**
 * 2027 양육지원급여를 계산한다.
 * @throws RangeError birthDate 형식이 YYYY-MM-DD가 아니거나 실제 달력에 없는 날짜일 때
 */
export function calculateChildBenefit(input: ChildBenefitInput): ChildBenefitResult {
  const { year, month } = parseBirthDate(input.birthDate);
  const normalized: NormalizedInput = {
    birthDate: input.birthDate,
    birthYear: year,
    birthMonth: month,
    childOrder: input.childOrder,
    region: input.region,
    care: input.care,
    twins: Boolean(input.twins),
  };

  if (year < 2027) {
    return {
      eligible: false,
      ineligibleReason: 'before-2027',
      assumedFutureYear: false,
      input: normalized,
      children: [],
      welcomeTotal: 0,
      allowanceTotal: 0,
      lifetimeTotal: 0,
      yearly: [],
      settlement: buildSettlement([], normalized),
      comparison: {
        available: false,
        note:
          '2027-01-01 이전 출생아는 이번 개편(아이맞이지원금·아동기본수당) 적용 대상이 아닙니다. 기존 제도(첫만남이용권·부모급여·아동수당 등)가 유지되며, 이 계산기는 2027년 개편 기준만 계산합니다.',
      },
    };
  }

  const children: ChildResult[] = normalized.twins
    ? [
        buildChild('a', '아이 1 (쌍둥이 중 먼저 출생)', normalized.childOrder, normalized),
        buildChild('b', '아이 2 (쌍둥이 중 나중 출생)', nextOrder(normalized.childOrder), normalized),
      ]
    : [buildChild('a', '이번 출생아', normalized.childOrder, normalized)];

  const welcomeTotal = children.reduce((s, c) => s + c.welcome.total, 0);
  const allowanceTotal = children.reduce((s, c) => s + c.allowance.total, 0);
  const lifetimeTotal = welcomeTotal + allowanceTotal;
  const yearly = buildYearly(children, normalized);
  const settlement = buildSettlement(children, normalized);

  const partial = {
    eligible: true,
    assumedFutureYear: year > 2027,
    input: normalized,
    children,
    welcomeTotal,
    allowanceTotal,
    lifetimeTotal,
  };

  return {
    ...partial,
    yearly,
    settlement,
    comparison: buildComparison(partial),
  };
}

/** 결과를 URL 쿼리로 직렬화 (공유 링크용) */
export function toQueryString(input: ChildBenefitInput): string {
  const params = new URLSearchParams();
  params.set('birth', input.birthDate);
  params.set('order', String(input.childOrder));
  params.set('region', input.region);
  params.set('care', input.care);
  params.set('twins', input.twins ? '1' : '0');
  return params.toString();
}

/** URL 쿼리에서 입력값을 복원한다. 잘못된 값은 기본값으로 대체한다. */
export function parseQueryString(search: string): ChildBenefitInput {
  const params = new URLSearchParams(search);
  const birth = params.get('birth') ?? '';
  let birthDate = '2027-03-15';
  if (DATE_RE.test(birth)) {
    try {
      parseBirthDate(birth);
      birthDate = birth;
    } catch {
      /* 기본값 유지 */
    }
  }
  const orderRaw = Number(params.get('order'));
  const childOrder: ChildOrder = orderRaw === 2 ? 2 : orderRaw === 3 ? 3 : 1;
  const region: RegionType = params.get('region') === 'priority' ? 'priority' : 'general';
  const care: CareType = params.get('care') === 'institution' ? 'institution' : 'home';
  const twins = params.get('twins') === '1' || params.get('twins') === 'true';
  return { birthDate, childOrder, region, care, twins };
}
