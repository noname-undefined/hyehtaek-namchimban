import { describe, expect, it } from 'vitest';
import {
  calculateWithholding,
  computeWithholding,
  parseWithholdingQuery,
  withholdingToQueryString,
} from '../withholding';

describe('computeWithholding', () => {
  it('2026년 3.3%(소득세 3% + 지방소득세 0.3%)를 계산한다', () => {
    const r = computeWithholding(3_000_000, 0.03);
    expect(r.incomeTax).toBe(90_000);
    expect(r.localTax).toBe(9_000);
    expect(r.withholding).toBe(99_000);
    expect(r.net).toBe(2_901_000);
  });

  it('2027년 2.2%(소득세 2% + 지방소득세 0.2%)를 계산한다', () => {
    const r = computeWithholding(3_000_000, 0.02);
    expect(r.incomeTax).toBe(60_000);
    expect(r.localTax).toBe(6_000);
    expect(r.withholding).toBe(66_000);
    expect(r.net).toBe(2_934_000);
  });

  it('원 미만은 절사한다', () => {
    const r = computeWithholding(1_234_567, 0.03);
    expect(r.incomeTax).toBe(37_037);
    expect(r.localTax).toBe(3_703);
    expect(r.withholding).toBe(40_740);
    expect(r.net).toBe(1_193_827);
  });

  it('금액이 0이면 원천징수도 0이다', () => {
    expect(computeWithholding(0, 0.03)).toEqual({ incomeTax: 0, localTax: 0, withholding: 0, net: 0 });
  });

  it('음수·비숫자 금액은 RangeError를 던진다', () => {
    expect(() => computeWithholding(-1, 0.03)).toThrow(RangeError);
    expect(() => computeWithholding(Number.NaN, 0.03)).toThrow(RangeError);
    expect(() => computeWithholding(Number.POSITIVE_INFINITY, 0.03)).toThrow(RangeError);
  });
});

describe('calculateWithholding — 월 급여 기준', () => {
  it('월 300만원: 2026 실수령 2,901,000원 → 2027 2,934,000원, 월 33,000원·연 396,000원 차이', () => {
    const r = calculateWithholding({ gross: 3_000_000, period: 'month' });
    expect(r.year2026.incomeTaxRate).toBe(0.03);
    expect(r.year2026.localTaxRate).toBe(0.003);
    expect(r.year2026.withholding).toBe(99_000);
    expect(r.year2026.net).toBe(2_901_000);

    expect(r.year2027.incomeTaxRate).toBe(0.02);
    expect(r.year2027.localTaxRate).toBe(0.002);
    expect(r.year2027.withholding).toBe(66_000);
    expect(r.year2027.net).toBe(2_934_000);

    expect(r.diffPerPayment).toBe(33_000);
    expect(r.monthlyDiff).toBe(33_000);
    expect(r.annualDiff).toBe(396_000);
    expect(r.monthlyNet2026).toBe(2_901_000);
    expect(r.monthlyNet2027).toBe(2_934_000);
    expect(r.annualNet2026).toBe(2_901_000 * 12);
    expect(r.annualNet2027).toBe(2_934_000 * 12);
    expect(r.exceptionApplied).toBe(false);
  });

  it('월 100만원: 월 11,000원·연 132,000원 차이', () => {
    const r = calculateWithholding({ gross: 1_000_000, period: 'month' });
    expect(r.year2026.withholding).toBe(33_000);
    expect(r.year2027.withholding).toBe(22_000);
    expect(r.diffPerPayment).toBe(11_000);
    expect(r.annualDiff).toBe(132_000);
  });

  it('실효 원천징수율은 2026년 약 3.3%, 2027년 약 2.2%이다', () => {
    const r = calculateWithholding({ gross: 1_234_567, period: 'month' });
    expect(r.year2026.effectiveRate).toBeCloseTo(0.033, 4);
    expect(r.year2027.effectiveRate).toBeCloseTo(0.022, 4);
    expect(r.diffPerPayment).toBe(13_580);
  });
});

describe('calculateWithholding — 연 소득 기준', () => {
  it('연 3,000만원: 2026 실수령 29,010,000원 → 2027 29,340,000원, 연 330,000원·월 27,500원 차이', () => {
    const r = calculateWithholding({ gross: 30_000_000, period: 'year' });
    expect(r.year2026.withholding).toBe(990_000);
    expect(r.year2027.withholding).toBe(660_000);
    expect(r.diffPerPayment).toBe(330_000);
    expect(r.annualDiff).toBe(330_000);
    expect(r.monthlyDiff).toBe(27_500);
    expect(r.annualNet2026).toBe(29_010_000);
    expect(r.annualNet2027).toBe(29_340_000);
    expect(r.monthlyNet2026).toBe(Math.round(29_010_000 / 12));
    expect(r.monthlyNet2027).toBe(Math.round(29_340_000 / 12));
  });
});

describe('calculateWithholding — 3.3% 유지 예외 직종', () => {
  it('예외 직종이면 2027년에도 3.3%가 적용되어 차이가 0이다', () => {
    const r = calculateWithholding({ gross: 3_000_000, period: 'month', exceptionOccupation: true });
    expect(r.exceptionApplied).toBe(true);
    expect(r.year2027.incomeTaxRate).toBe(0.03);
    expect(r.year2027.withholding).toBe(99_000);
    expect(r.year2027.net).toBe(2_901_000);
    expect(r.diffPerPayment).toBe(0);
    expect(r.monthlyDiff).toBe(0);
    expect(r.annualDiff).toBe(0);
  });
});

describe('calculateWithholding — 경계·쿼리', () => {
  it('0원·음수·비숫자 처리를 한다', () => {
    const zero = calculateWithholding({ gross: 0, period: 'month' });
    expect(zero.diffPerPayment).toBe(0);
    expect(zero.year2027.net).toBe(0);
    expect(() => calculateWithholding({ gross: -100, period: 'month' })).toThrow(RangeError);
    expect(() => calculateWithholding({ gross: Number.NaN, period: 'year' })).toThrow(RangeError);
  });

  it('쿼리 직렬화·복원 라운드트립', () => {
    const input = { gross: 2_500_000, period: 'year' as const, exceptionOccupation: true };
    expect(parseWithholdingQuery(`?${withholdingToQueryString(input)}`)).toEqual(input);
    expect(parseWithholdingQuery('')).toEqual({ gross: 3_000_000, period: 'month', exceptionOccupation: false });
  });
});
