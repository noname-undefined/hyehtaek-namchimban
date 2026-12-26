/**
 * 2027 양육지원급여 정책 상수 — 근거: web-project/01-market-research.md (확인일 2026-12-25)
 *
 * 모든 금액은 위 조사 문서의 [확인] 근거만 사용한다. 확인되지 않은 지자체 금액·우대지역 목록은 담지 않는다.
 */
export const CHILD_BENEFIT_SOURCES = {
  bokjiro: {
    label: '복지로 — 2027 양육지원급여 안내(2026-12-04)',
    url: 'https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1310715_1114.html',
  },
  yna: {
    label: '연합뉴스 — 2027 양육지원급여 보도(2026-12-22)',
    url: 'https://www.yna.co.kr/view/AKR20261221154600530',
  },
  betterFuture: {
    label: '인구전략위원회 — 2027 양육지원급여 Q&A',
    url: 'https://www.betterfuture.go.kr/home/kor/M916047858/board.do?act=detail&idx=3131',
  },
} as const;

export const CHILD_BENEFIT_2027 = {
  /** 데이터 확인 기준일 */
  checkedAt: '2026-12-25',
  /** 정책 시행일 (제도 시행은 2027-07-01, 2027-01-01 출생아부터 소급) */
  effectiveFrom: '2027-07-01',
  retroactiveFrom: '2027-01-01',
  /** 아이맞이지원금 — 첫째/둘째/셋째 이상 기본금액 및 우대지역 가산 */
  welcomeGrant: {
    amounts: { 1: 10_000_000, 2: 12_000_000, 3: 15_000_000 } as Record<1 | 2 | 3, number>,
    priorityAdd: 5_000_000,
    installments: 4,
    /** 출생 후 1년간 분기 4회 — 정확한 지급일은 미발표. 복지부 1월생 예시(상반기 250만×2회)와 일치하는 배치 */
    installmentMonthOffsets: [0, 3, 6, 9] as readonly number[],
    payMethod: '현금',
  },
  /** 아동기본수당 — 13세 미만 아동 */
  childAllowance: {
    monthlyBase: 200_000,
    monthlyPriority: 300_000,
    /** 어린이집 미이용 가정양육 0~1세 추가 */
    homeCareAddOn: 300_000,
    /** 가산 적용 기간: 0~1세 = 24개월 */
    homeCareAddOnMonths: 24,
    /** 13세 미만 = 만 13세가 되기 전까지 156개월 */
    totalMonths: 156,
    /** 기본금액의 절반 현금·절반 지역사랑상품권 등 */
    cashShareOfBase: 0.5,
  },
  /** 복지부 정산 예시(1월생 첫째, 가정보육): 상반기 첫만남이용권 200만 + 부모급여 600만 = 800만 vs 개편 상반기 아이맞이지원금 500만 → 300만 초과분 하반기 차감 */
  retroExample: {
    firstMeetingVoucherFirstChild: 2_000_000,
    parentalBenefit0PerMonth: 1_000_000,
    description:
      '복지부 예시: 1월생 첫째가 상반기에 첫만남이용권 200만원 + 부모급여 600만원 = 800만원을 받았고, 개편 기준 상반기 아이맞이지원금 몫은 500만원(250만×2회)이므로 300만원 초과분을 하반기 아이맞이지원금에서 차감합니다. 아동기본수당은 1~6월분 차액을 7월에 일괄 지급합니다.',
  },
  /** 복지부가 제시한 현행 대비 비교 수치: 수도권(기본지역) 첫째·가정보육·0~12세 3,560만원 → 4,840만원(+1,280만원) */
  comparison: {
    currentTotal: 35_600_000,
    newTotal: 48_400_000,
    diff: 12_800_000,
    scope: '수도권(기본지역)·첫째·가정보육·0~12세',
    note: '보건복지부 질의응답 표와 제3자 계산기 교차 확인치입니다. 다른 출생순위·우대지역·어린이집 조건의 현행(개편 전) 총액은 이 조사에서 확인되지 않았습니다.',
  },
  statusNote:
    '2027-12-25 확인 기준: 예산 의결(2026-12-02)과 복지부 발표(2026-12-03)로 방향은 확정됐으나, 근거 법률인 아동수당법 개정안은 2026-12-21 법제사법위원회 통과 단계로 본회의 의결 여부가 확인되지 않았습니다. 우대지역 최종 목록·세부 신청 절차·지급일도 미발표입니다.',
} as const;
