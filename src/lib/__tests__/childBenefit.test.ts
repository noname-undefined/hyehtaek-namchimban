import { describe, expect, it } from 'vitest';
import {
  calculateChildBenefit,
  parseQueryString,
  toQueryString,
  type ChildBenefitInput,
} from '../childBenefit';

const base: ChildBenefitInput = {
  birthDate: '2027-03-15',
  childOrder: 1,
  region: 'general',
  care: 'home',
  twins: false,
};

describe('calculateChildBenefit — 기본 금액', () => {
  it('첫째·기본지역·가정보육 0~12세 총액은 복지부 공개 수치 4,840만원과 일치한다', () => {
    const r = calculateChildBenefit(base);
    expect(r.eligible).toBe(true);
    expect(r.welcomeTotal).toBe(10_000_000);
    expect(r.allowanceTotal).toBe(38_400_000);
    expect(r.lifetimeTotal).toBe(48_400_000);
    expect(r.children).toHaveLength(1);
    const c = r.children[0];
    expect(c.allowance.monthlyBase).toBe(200_000);
    expect(c.allowance.monthlyAddOn).toBe(300_000);
    expect(c.allowance.monthlyInitial).toBe(500_000);
    expect(c.allowance.monthlyStandard).toBe(200_000);
    expect(c.allowance.monthsTotal).toBe(156);
    expect(c.allowance.addOnMonths).toBe(24);
    expect(c.allowance.totalBase).toBe(31_200_000);
    expect(c.allowance.totalAddOn).toBe(7_200_000);
  });

  it('아이맞이지원금은 4회 균등 분할(250만원×4)되고 출생월·3·6·9개월에 배치된다', () => {
    const r = calculateChildBenefit(base);
    const ins = r.children[0].welcome.installments;
    expect(ins).toHaveLength(4);
    expect(ins.map((i) => i.amount)).toEqual([2_500_000, 2_500_000, 2_500_000, 2_500_000]);
    expect(ins.map((i) => i.yearMonth)).toEqual(['2027-03', '2027-06', '2027-09', '2027-12']);
    expect(ins.reduce((s, i) => s + i.amount, 0)).toBe(10_000_000);
  });

  it('둘째는 1,200만원, 셋째 이상은 1,500만원이다', () => {
    const second = calculateChildBenefit({ ...base, childOrder: 2 });
    expect(second.welcomeTotal).toBe(12_000_000);
    expect(second.lifetimeTotal).toBe(50_400_000);
    expect(second.children[0].welcome.installments[0].amount).toBe(3_000_000);

    const third = calculateChildBenefit({ ...base, childOrder: 3 });
    expect(third.welcomeTotal).toBe(15_000_000);
    expect(third.lifetimeTotal).toBe(53_400_000);
    expect(third.children[0].welcome.installments[0].amount).toBe(3_750_000);
  });

  it('우대지역은 아이맞이 +500만원, 아동기본수당 월 30만원이 적용된다', () => {
    const r = calculateChildBenefit({ ...base, region: 'priority' });
    const c = r.children[0];
    expect(c.welcome.priorityAdd).toBe(5_000_000);
    expect(c.welcome.total).toBe(15_000_000);
    expect(c.welcome.perInstallment).toBe(3_750_000);
    expect(c.allowance.monthlyBase).toBe(300_000);
    // 우대지역 월 30만 + 가정양육 가산 30만 (중복 적용 방식은 세부 기준 미발표)
    expect(c.allowance.monthlyInitial).toBe(600_000);
    expect(c.allowance.totalBase).toBe(46_800_000);
    expect(r.lifetimeTotal).toBe(69_000_000);
  });

  it('어린이집·기관 이용은 가정양육 가산(+30만)이 적용되지 않는다', () => {
    const r = calculateChildBenefit({ ...base, care: 'institution' });
    const c = r.children[0];
    expect(c.allowance.monthlyAddOn).toBe(0);
    expect(c.allowance.addOnMonths).toBe(0);
    expect(c.allowance.monthlyInitial).toBe(200_000);
    expect(c.allowance.totalAddOn).toBe(0);
    expect(r.allowanceTotal).toBe(31_200_000);
    expect(r.lifetimeTotal).toBe(41_200_000);
  });

  it('아동기본수당 기본금액의 절반은 현금, 절반은 지역사랑상품권 등으로 계산된다', () => {
    const c = calculateChildBenefit(base).children[0];
    expect(c.allowance.monthlyBaseCash).toBe(100_000);
    expect(c.allowance.monthlyBaseVoucher).toBe(100_000);
  });
});

describe('calculateChildBenefit — 쌍둥이·다태아', () => {
  it('첫째 출산 쌍둥이는 첫째+둘째 순위로 각각 산정해 합산한다', () => {
    const r = calculateChildBenefit({ ...base, twins: true });
    expect(r.children).toHaveLength(2);
    expect(r.children.map((c) => c.order)).toEqual([1, 2]);
    expect(r.welcomeTotal).toBe(22_000_000); // 1,000만 + 1,200만
    expect(r.allowanceTotal).toBe(76_800_000); // 3,840만 × 2
    expect(r.lifetimeTotal).toBe(98_800_000);
    // 두 아이의 아이맞이지원금 지급월이 같다
    expect(r.children[0].welcome.installments[0].yearMonth).toBe(
      r.children[1].welcome.installments[0].yearMonth,
    );
  });

  it('둘째 출산 쌍둥이는 둘째+셋째 이상 순위로 산정한다', () => {
    const r = calculateChildBenefit({ ...base, childOrder: 2, twins: true });
    expect(r.children.map((c) => c.order)).toEqual([2, 3]);
    expect(r.welcomeTotal).toBe(27_000_000); // 1,200만 + 1,500만
    expect(r.lifetimeTotal).toBe(27_000_000 + 76_800_000);
  });

  it('셋째 출산 쌍둥이는 두 아이 모두 셋째 이상(1,500만)으로 산정한다', () => {
    const r = calculateChildBenefit({ ...base, childOrder: 3, twins: true });
    expect(r.children.map((c) => c.order)).toEqual([3, 3]);
    expect(r.welcomeTotal).toBe(30_000_000);
  });

  it('쌍둥이의 연도별 현금흐름 합계는 총액과 같다', () => {
    const r = calculateChildBenefit({ ...base, twins: true });
    const sum = r.yearly.reduce((s, row) => s + row.total, 0);
    expect(sum).toBe(r.lifetimeTotal);
    expect(r.yearly[r.yearly.length - 1].cumulative).toBe(r.lifetimeTotal);
  });
});

describe('calculateChildBenefit — 2027년 1~6월생 소급·차액 정산', () => {
  it('1월생 첫째·가정양육은 복지부 예시(800만 vs 500만 → 300만 차감)와 일치한다', () => {
    const r = calculateChildBenefit({ ...base, birthDate: '2027-01-15' });
    expect(r.settlement.applies).toBe(true);
    expect(r.settlement.numeric).toBe(true);
    expect(r.settlement.h1Months).toBe(6);
    expect(r.settlement.h1NewInstallments).toBe(2);
    expect(r.settlement.h1NewAmount).toBe(5_000_000);
    expect(r.settlement.existingH1Amount).toBe(8_000_000);
    expect(r.settlement.excessDeduction).toBe(3_000_000);
  });

  it('3월생 첫째·가정양육은 상반기 회차 2회(3월·6월)로 계산된다', () => {
    const r = calculateChildBenefit({ ...base, birthDate: '2027-03-15' });
    expect(r.settlement.applies).toBe(true);
    expect(r.settlement.h1Months).toBe(4);
    expect(r.settlement.h1NewInstallments).toBe(2);
    expect(r.settlement.h1NewAmount).toBe(5_000_000);
    expect(r.settlement.existingH1Amount).toBe(6_000_000); // 200만 + 100만×4개월
    expect(r.settlement.excessDeduction).toBe(1_000_000);
  });

  it('6월생 첫째·가정양육은 상반기 회차 1회(6월)로 계산된다', () => {
    const r = calculateChildBenefit({ ...base, birthDate: '2027-06-10' });
    expect(r.settlement.applies).toBe(true);
    expect(r.settlement.h1Months).toBe(1);
    expect(r.settlement.h1NewInstallments).toBe(1);
    expect(r.settlement.h1NewAmount).toBe(2_500_000);
    expect(r.settlement.existingH1Amount).toBe(3_000_000); // 200만 + 100만×1개월
    expect(r.settlement.excessDeduction).toBe(500_000);
  });

  it('7월생부터는 소급 정산 대상이 아니다', () => {
    for (const date of ['2027-07-01', '2027-12-31']) {
      const r = calculateChildBenefit({ ...base, birthDate: date });
      expect(r.settlement.applies).toBe(false);
      expect(r.settlement.notes.join(' ')).toContain('7월 이후');
    }
  });

  it('둘째·어린이집·우대지역·쌍둥이는 확인된 예시가 없어 정산액을 계산하지 않는다', () => {
    const cases: Partial<ChildBenefitInput>[] = [
      { childOrder: 2 },
      { care: 'institution' },
      { region: 'priority' },
      { twins: true },
    ];
    for (const patch of cases) {
      const r = calculateChildBenefit({ ...base, birthDate: '2027-01-15', ...patch });
      expect(r.settlement.applies).toBe(true);
      expect(r.settlement.numeric).toBe(false);
      expect(r.settlement.excessDeduction).toBeUndefined();
    }
  });

  it('2월생 첫째·가정양육은 회차 2회(2월·5월), 기존 급여 700만원으로 계산된다', () => {
    const r = calculateChildBenefit({ ...base, birthDate: '2027-02-01' });
    expect(r.settlement.h1Months).toBe(5);
    expect(r.settlement.h1NewInstallments).toBe(2);
    expect(r.settlement.existingH1Amount).toBe(7_000_000);
    expect(r.settlement.excessDeduction).toBe(2_000_000);
  });

  it('소급 정산이 있어도 0~13세 총액은 동일하다', () => {
    const jan = calculateChildBenefit({ ...base, birthDate: '2027-01-15' });
    const aug = calculateChildBenefit({ ...base, birthDate: '2027-08-15' });
    expect(jan.lifetimeTotal).toBe(48_400_000);
    expect(aug.lifetimeTotal).toBe(48_400_000);
  });
});

describe('calculateChildBenefit — 적용 경계', () => {
  it('2027-01-01은 적용 대상, 2026-12-31은 비대상이다', () => {
    const first = calculateChildBenefit({ ...base, birthDate: '2027-01-01' });
    expect(first.eligible).toBe(true);
    expect(first.lifetimeTotal).toBe(48_400_000);

    const last = calculateChildBenefit({ ...base, birthDate: '2026-12-31' });
    expect(last.eligible).toBe(false);
    expect(last.ineligibleReason).toBe('before-2027');
    expect(last.lifetimeTotal).toBe(0);
    expect(last.children).toHaveLength(0);
    expect(last.settlement.applies).toBe(false);
    expect(last.comparison.available).toBe(false);
  });

  it('2028년 이후 출생(예정)아는 2027 제도 유지 가정으로 계산하고 assumedFutureYear=true를 표시한다', () => {
    const r = calculateChildBenefit({ ...base, birthDate: '2028-05-01' });
    expect(r.eligible).toBe(true);
    expect(r.assumedFutureYear).toBe(true);
    expect(r.lifetimeTotal).toBe(48_400_000);
    expect(r.settlement.applies).toBe(false);
  });

  it('잘못된 날짜 형식·존재하지 않는 날짜는 RangeError를 던진다', () => {
    expect(() => calculateChildBenefit({ ...base, birthDate: '2027/03/15' })).toThrow(RangeError);
    expect(() => calculateChildBenefit({ ...base, birthDate: '2027-02-30' })).toThrow(RangeError);
    expect(() => calculateChildBenefit({ ...base, birthDate: '2027-13-01' })).toThrow(RangeError);
    expect(() => calculateChildBenefit({ ...base, birthDate: '' })).toThrow(RangeError);
  });
});

describe('calculateChildBenefit — 연도별 현금흐름', () => {
  it('2027-03생은 2027년~2040년 14개 연도로 나뉘고 합계·누적이 총액과 일치한다', () => {
    const r = calculateChildBenefit(base);
    expect(r.yearly[0].year).toBe(2027);
    expect(r.yearly[r.yearly.length - 1].year).toBe(2040);
    expect(r.yearly).toHaveLength(14);
    // 2027년: 아이맞이지원금 1,000만 + 아동기본수당 3월~12월 10개월×50만 = 1,500만
    expect(r.yearly[0].welcome).toBe(10_000_000);
    expect(r.yearly[0].allowance).toBe(5_000_000);
    expect(r.yearly[0].total).toBe(15_000_000);
    // 2028년: 12개월×50만 = 600만
    expect(r.yearly[1].allowance).toBe(6_000_000);
    // 2029년: 1~2월 가산(50만×2) + 3~12월 기본(20만×10) = 300만
    expect(r.yearly[2].allowance).toBe(3_000_000);
    // 2040년: 1~2월 20만×2 = 40만
    expect(r.yearly[13].total).toBe(400_000);
    expect(r.yearly.reduce((s, row) => s + row.total, 0)).toBe(r.lifetimeTotal);
    expect(r.yearly[r.yearly.length - 1].cumulative).toBe(r.lifetimeTotal);
  });

  it('연말 12월생은 다음 해로 이어지는 14개 연도로 계산된다', () => {
    const r = calculateChildBenefit({ ...base, birthDate: '2027-12-20' });
    expect(r.yearly[0].year).toBe(2027);
    // 12월생: 1회차 250만원 + 아동기본수당 12월 1개월 50만원 (2~4회차는 2028년으로 넘어감)
    expect(r.yearly[0].welcome).toBe(2_500_000);
    expect(r.yearly[0].allowance).toBe(500_000);
    expect(r.yearly[0].total).toBe(3_000_000);
    expect(r.yearly[1].welcome).toBe(7_500_000);
    expect(r.yearly[r.yearly.length - 1].year).toBe(2040);
    expect(r.yearly.reduce((s, row) => s + row.total, 0)).toBe(48_400_000);
  });
});

describe('calculateChildBenefit — 현행 대비 증감 비교', () => {
  it('기본지역·첫째·가정보육·2027년생은 복지부 비교치(3,560만 → 4,840만, +1,280만)를 표시한다', () => {
    const r = calculateChildBenefit(base);
    expect(r.comparison.available).toBe(true);
    expect(r.comparison.currentTotal).toBe(35_600_000);
    expect(r.comparison.newTotal).toBe(48_400_000);
    expect(r.comparison.diff).toBe(12_800_000);
  });

  it('다른 조건(우대지역·어린이집·둘째·쌍둥이)은 확인된 현행 총액이 없어 비교 불가로 표시한다', () => {
    const variants: Partial<ChildBenefitInput>[] = [
      { region: 'priority' },
      { care: 'institution' },
      { childOrder: 2 },
      { twins: true },
    ];
    for (const patch of variants) {
      const r = calculateChildBenefit({ ...base, ...patch });
      expect(r.comparison.available).toBe(false);
      expect(r.comparison.newTotal).toBe(r.lifetimeTotal);
      expect(r.comparison.diff).toBeUndefined();
    }
  });
});

describe('childBenefit URL 쿼리', () => {
  it('입력값을 쿼리로 직렬화하고 그대로 복원한다', () => {
    const input: ChildBenefitInput = {
      birthDate: '2027-05-20',
      childOrder: 2,
      region: 'priority',
      care: 'institution',
      twins: true,
    };
    const qs = toQueryString(input);
    expect(parseQueryString(`?${qs}`)).toEqual(input);
  });

  it('잘못된 쿼리 값은 기본값으로 대체한다', () => {
    expect(parseQueryString('?birth=bad&order=9&region=x&care=y&twins=z')).toEqual({
      birthDate: '2027-03-15',
      childOrder: 1,
      region: 'general',
      care: 'home',
      twins: false,
    });
    expect(parseQueryString('')).toEqual({
      birthDate: '2027-03-15',
      childOrder: 1,
      region: 'general',
      care: 'home',
      twins: false,
    });
  });
});
