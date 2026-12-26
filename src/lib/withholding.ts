/**
 * 2027 프리랜서·N잡러 인적용역 원천징수 계산 (순수 TypeScript, DOM 의존 없음)
 *
 * 근거: 소득세법 제129조 제1항 제3호 (법률 제22151호, 2026-12-22 일부개정, 2027-01-01 시행)
 * - 2026년: 소득세 3% + 지방소득세 0.3% = 3.3%
 * - 2027-01-01 이후 지급분: 소득세 2% + 지방소득세 0.2% = 2.2%
 * - 예외(3.3% 유지): 의료보건, 보험모집인, 방문판매, 음료품 계약배달
 */

export type WithholdingPeriod = 'month' | 'year';

export interface WithholdingInput {
  /** 입력 기간 기준 세전 금액(원) */
  gross: number;
  /** 'month' = 매월 지급액 기준, 'year' = 연간 지급액 기준 */
  period: WithholdingPeriod;
  /** 3.3% 유지 예외 직종 여부 */
  exceptionOccupation?: boolean;
}

export interface WithholdingYearResult {
  year: 2026 | 2027;
  incomeTaxRate: number;
  localTaxRate: number;
  incomeTax: number;
  localTax: number;
  withholding: number;
  /** 세전 금액 - 원천징수 */
  net: number;
  /** 실효 원천징수율 (withholding / gross) */
  effectiveRate: number;
}

export interface WithholdingResult {
  input: Required<WithholdingInput>;
  year2026: WithholdingYearResult;
  year2027: WithholdingYearResult;
  /** 입력 기간 1회 지급분 기준 실수령 차이 (2027 - 2026) */
  diffPerPayment: number;
  /** 월 환산 차이 */
  monthlyDiff: number;
  /** 연 환산 차이 */
  annualDiff: number;
  monthlyNet2026: number;
  monthlyNet2027: number;
  annualNet2026: number;
  annualNet2027: number;
  /** 예외 직종으로 2027년에도 3.3%가 적용되었는지 */
  exceptionApplied: boolean;
}

export const WITHHOLDING_RATES = {
  2026: { incomeTaxRate: 0.03, localTaxRate: 0.003 },
  2027: { incomeTaxRate: 0.02, localTaxRate: 0.002 },
} as const;

export const WITHHOLDING_EXCEPTIONS = [
  '의료보건',
  '보험모집인',
  '방문판매',
  '음료품 계약배달',
] as const;

/**
 * 원천징수액 계산: 소득세 = 세전 금액 × 소득세율(원 미만 절사), 지방소득세 = 소득세 × 10%(원 미만 절사)
 * 실제 원천징수는 국세청 단수 처리 방식에 따라 1원 이내 차이가 날 수 있다.
 */
export function computeWithholding(gross: number, incomeTaxRate: number): {
  incomeTax: number;
  localTax: number;
  withholding: number;
  net: number;
} {
  if (!Number.isFinite(gross) || gross < 0) {
    throw new RangeError('gross must be a non-negative finite number');
  }
  const safeGross = Math.floor(gross);
  const incomeTax = Math.floor(safeGross * incomeTaxRate);
  const localTax = Math.floor(incomeTax * 0.1);
  const withholding = incomeTax + localTax;
  return { incomeTax, localTax, withholding, net: safeGross - withholding };
}

function buildYear(gross: number, year: 2026 | 2027, incomeTaxRate: number): WithholdingYearResult {
  const r = computeWithholding(gross, incomeTaxRate);
  const localTaxRate = Math.round(incomeTaxRate * 0.1 * 1000) / 1000;
  return {
    year,
    incomeTaxRate,
    localTaxRate,
    ...r,
    effectiveRate: gross > 0 ? r.withholding / Math.floor(gross) : 0,
  };
}

export function calculateWithholding(input: WithholdingInput): WithholdingResult {
  if (!Number.isFinite(input.gross) || input.gross < 0) {
    throw new RangeError('gross must be a non-negative finite number');
  }
  const gross = Math.floor(input.gross);
  const period: WithholdingPeriod = input.period === 'year' ? 'year' : 'month';
  const exceptionApplied = Boolean(input.exceptionOccupation);

  const rate2026 = WITHHOLDING_RATES[2026].incomeTaxRate;
  const rate2027 = exceptionApplied ? rate2026 : WITHHOLDING_RATES[2027].incomeTaxRate;

  const year2026 = buildYear(gross, 2026, rate2026);
  const year2027 = buildYear(gross, 2027, rate2027);

  const diffPerPayment = year2027.net - year2026.net;

  let monthlyDiff: number;
  let annualDiff: number;
  let monthlyNet2026: number;
  let monthlyNet2027: number;
  let annualNet2026: number;
  let annualNet2027: number;

  if (period === 'year') {
    annualDiff = diffPerPayment;
    annualNet2026 = year2026.net;
    annualNet2027 = year2027.net;
    monthlyDiff = Math.round(diffPerPayment / 12);
    monthlyNet2026 = Math.round(year2026.net / 12);
    monthlyNet2027 = Math.round(year2027.net / 12);
  } else {
    monthlyDiff = diffPerPayment;
    monthlyNet2026 = year2026.net;
    monthlyNet2027 = year2027.net;
    annualDiff = diffPerPayment * 12;
    annualNet2026 = year2026.net * 12;
    annualNet2027 = year2027.net * 12;
  }

  return {
    input: { gross, period, exceptionOccupation: exceptionApplied },
    year2026,
    year2027,
    diffPerPayment,
    monthlyDiff,
    annualDiff,
    monthlyNet2026,
    monthlyNet2027,
    annualNet2026,
    annualNet2027,
    exceptionApplied,
  };
}

export function withholdingToQueryString(input: WithholdingInput): string {
  const params = new URLSearchParams();
  params.set('gross', String(Math.floor(input.gross)));
  params.set('period', input.period);
  params.set('exception', input.exceptionOccupation ? '1' : '0');
  return params.toString();
}

export function parseWithholdingQuery(search: string): WithholdingInput {
  const params = new URLSearchParams(search);
  const grossParam = params.get('gross');
  const grossRaw = grossParam === null || grossParam.trim() === '' ? Number.NaN : Number(grossParam);
  const gross = Number.isFinite(grossRaw) && grossRaw >= 0 ? Math.min(Math.floor(grossRaw), 1_000_000_000) : 3_000_000;
  const period: WithholdingPeriod = params.get('period') === 'year' ? 'year' : 'month';
  const exceptionOccupation = params.get('exception') === '1' || params.get('exception') === 'true';
  return { gross, period, exceptionOccupation };
}
