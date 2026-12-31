/**
 * 2027년 달라지는 제도 데이터 — 근거: web-project/01-market-research.md (확인일 2026-12-25)
 *
 * status
 *  - confirmed  : 공식 고시·법률·의결·공포 등으로 확정 [확인]
 *  - pending    : 정부안·예산·국회 통과 단계로 법 개정·시행령·공포가 남아 있음 (미확정)
 *  - unpublished: 지자체·세부 기준·목록이 아직 발표되지 않음
 */

export type PolicyStatus = 'confirmed' | 'pending' | 'unpublished';
export type PolicyCategory = '급여·노동' | '세금·소득' | '출산·육아' | '복지·노후' | '자동차' | '일정·휴일';

export interface PolicyChangeItem {
  id: string;
  category: PolicyCategory;
  title: string;
  /** 핵심 수치 (크게 표시) */
  value: string;
  /** 2026년 대비 변경 내용 */
  change: string;
  /** 부가 설명 */
  detail: string;
  status: PolicyStatus;
  /** 상태 보충 설명 (왜 확정/대기인지) */
  statusNote?: string;
  effective: string;
  sourceLabel: string;
  sourceUrl: string;
  checkedAt: string;
  /** 대시보드 카드 강조 여부 */
  featured?: boolean;
}

export const POLICY_STATUS_META: Record<PolicyStatus, { label: string; shortLabel: string; description: string }> = {
  confirmed: {
    label: '확정',
    shortLabel: '확정',
    description: '공식 고시·법률·의결·공포 등 원문에서 확인된 항목입니다.',
  },
  pending: {
    label: '법 개정·시행령 대기',
    shortLabel: '법 개정·시행령 대기',
    description: '정부안·예산·국회 통과 단계로, 법률 개정·시행령·공포가 남아 있는 항목입니다.',
  },
  unpublished: {
    label: '지자체·세부기준 미발표',
    shortLabel: '미발표',
    description: '최종 목록·세부 기준·지급일 등이 아직 발표되지 않은 항목입니다.',
  },
};

export const POLICY_CHECKED_AT = '2026-12-25';

export const CHANGES_2027: PolicyChangeItem[] = [
  {
    id: 'minimum-wage',
    category: '급여·노동',
    title: '최저임금',
    value: '시간급 10,700원',
    change: '10,320원 → 10,700원 (+380원, +3.7%)',
    detail: '월 환산 2,236,300원(주 40시간·209시간 기준). 적용 기간 2027-01-01~12-31. 2027-01-01부터 시행 중.',
    status: 'confirmed',
    effective: '2027-01-01~12-31',
    sourceLabel: '고용노동부 고시 제2026-60호(2026-08-05)',
    sourceUrl: 'https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19744',
    checkedAt: '2027-01-01',
    featured: true,
  },
  {
    id: 'national-pension',
    category: '급여·노동',
    title: '국민연금 보험료율',
    value: '10%',
    change: '9.5% → 10% (근로자 4.75% → 5%, 사업주 5%)',
    detail: '2033년 13%까지 매년 0.5%p 인상 예정(국민연금법 부칙). 2027-01-01부터 시행 중.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '국민연금법 부칙 · 2027 4대보험 요율 정리',
    sourceUrl: 'https://studygov.kr/blog/20172-2027-4daebohum-yoyul-geunroja-budam/',
    checkedAt: '2027-01-01',
    featured: true,
  },
  {
    id: 'welcome-grant',
    category: '출산·육아',
    title: '아이맞이지원금 신설',
    value: '첫째 1,000만 · 둘째 1,200만 · 셋째+ 1,500만원',
    change: '신설 — 2027-01-01 이후 출생아, 출생 후 1년간 분기 4회 현금 지급',
    detail:
      '지방우대지역은 +500만원. 제도 시행일은 2027-07-01이지만 2027-01-01 출생아부터 소급 적용됩니다. 우대지역 최종 목록과 세부 지급일은 미발표입니다.',
    status: 'pending',
    statusNote:
      '예산 의결(2026-12-02)·복지부 발표(2026-12-03) 완료. 아동수당법 개정안(의안 2224172)은 2026-12-21 법제사법위원회 통과 후 본회의 계류. 2027-01-01 기준: 12-31 밤 필리버스터 종료 후 일몰법 5건만 처리되고 개정안은 본회의에 오르지 못한 채 해 넘김(미상정) — 임시국회 회기는 2027-01-08까지(자동 폐기 없음, 본회의 일정 미정), 표결 전 pending 유지.',
    effective: '2027-07-01 시행 · 2027-01-01 출생아부터 소급',
    sourceLabel: '복지로 — 2027 양육지원급여 안내',
    sourceUrl: 'https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1310715_1114.html',
    checkedAt: '2027-01-01',
    featured: true,
  },
  {
    id: 'child-allowance',
    category: '출산·육아',
    title: '아동기본수당 신설',
    value: '월 20만원 · 우대지역 30만원',
    change: '13세 미만 아동 전원. 0~1세 가정양육(어린이집 미이용) 월 30만원 추가',
    detail:
      '기본지역 가정양육 0~1세는 월 50만원. 기본금액은 절반 현금·절반 지역사랑상품권 등으로 지급됩니다. 1~6월 출생아의 1~6월분 차액은 7월에 일괄 지급합니다.',
    status: 'pending',
    statusNote:
      '아동수당법 개정안(의안 2224172)은 2026-12-21 법제사법위원회를 통과했고 본회의 의결 전입니다. 2027-01-01 기준: 12-31 본회의 미상정·해 넘김(임시국회 2027-01-08까지), 표결 전 pending. 2027년 예산(아동기본수당 3조 3,252억 원·아이맞이지원금 1조 1,135억 원, 상반기 소급 순증 2,389억 원)은 2026-12-02 확정됐으나 근거 법 통과 전이라 시행령 제정 대기 중입니다. 참고: 2026-12-31 이전 출생아의 기존 아동수당을 월 20만원으로 올리는 문진석 의원 개정안도 본회의 계류 중(미확정).',
    effective: '2027-07-01 시행 · 2027-01-01 출생아부터 소급',
    sourceLabel: '복지로 — 2027 양육지원급여 안내',
    sourceUrl: 'https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1310715_1114.html',
    checkedAt: '2027-01-01',
    featured: true,
  },
  {
    id: 'health-insurance',
    category: '급여·노동',
    title: '건강보험료율',
    value: '7.19% 동결',
    change: '7.19% 유지 (근로자 3.595%)',
    detail: '건강보험정책심의위원회 2026-09-08 의결.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '2027 4대보험 요율 정리',
    sourceUrl: 'https://www.yewonhr.com/salary-management/27%eb%85%84-4%eb%8c%80%eb%b3%b4%ed%97%98-%ec%9a%94%ec%9c%a8/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'long-term-care',
    category: '급여·노동',
    title: '장기요양보험료율',
    value: '건강보험료의 13.90% (소득 대비 0.9994%)',
    change: '소득 대비 0.9448% → 0.9994%',
    detail: '건강보험료율의 13.90%로 인상. 대통령령 제37003호(2026-12-29 공포)로 확정되어 2027-01-01 시행.',
    status: 'confirmed',
    statusNote: '대통령령 제37003호(2026-12-29 공포)로 확정.',
    effective: '2027-01-01',
    sourceLabel: '대통령령 제37003호(2026-12-29 공포) · 2027 4대보험 요율 정리',
    sourceUrl: 'https://studygov.kr/blog/20172-2027-4daebohum-yoyul-geunroja-budam/',
    checkedAt: '2027-01-01',
  },
  {
    id: 'employment-insurance',
    category: '급여·노동',
    title: '고용보험료율(실업급여)',
    value: '2.0% (근로자 1.0%)',
    change: '1.8%(근로자 0.9%) → 2.0%(근로자 1.0%)',
    detail:
      '고용보험법 시행령(대통령령 제37052호)·보험료징수법 시행령(대통령령 제37053호)이 2026-12-31 관보 공포되어 2027-01-01 시행. 실업급여 보험료율 1.8%→2.0%, 가입 기준 월 보수 80만원 이상.',
    status: 'confirmed',
    statusNote: '고용보험법 시행령 제37052호·보험료징수법 시행령 제37053호(2026-12-31 공포, 2027-01-01 시행).',
    effective: '2027-01-01',
    sourceLabel: '고용보험법 시행령 제37052호 · 보험료징수법 시행령 제37053호(2026-12-31 공포)',
    sourceUrl: 'https://studygov.kr/blog/20172-2027-4daebohum-yoyul-geunroja-budam/',
    checkedAt: '2027-01-01',
  },
  {
    id: 'withholding',
    category: '세금·소득',
    title: '프리랜서 인적용역 원천징수',
    value: '2.2% (소득세 2% + 지방 0.2%)',
    change: '3.3% → 2.2%',
    detail:
      '2027-01-01 이후 지급분부터 적용(지급일 기준). 의료보건·보험모집인·방문판매·음료품 계약배달은 3.3% 유지. 원천징수는 선납이라 2028년 5월 종합소득세에서 환급이 줄거나 추가 납부가 생길 수 있습니다.',
    status: 'confirmed',
    effective: '2027-01-01 지급분부터',
    sourceLabel: '소득세법 제129조(법률 제22151호, 2026-12-22 일부개정)',
    sourceUrl:
      'https://www.law.go.kr/LSW/lsLinkProc.do?efYd=20270101&joNo=012900&lsNm=%EC%86%8C%EB%93%9D%EC%84%B8%EB%B2%95&mode=11',
    checkedAt: POLICY_CHECKED_AT,
    featured: true,
  },
  {
    id: 'median-income',
    category: '세금·소득',
    title: '기준 중위소득',
    value: '4인 6,929,885원 · 1인 2,736,042원',
    change: '4인 6,494,738원 → 6,929,885원 (+6.70%)',
    detail:
      '생계급여 기준(중위 32%): 4인 2,217,563원, 1인 875,533원. 보건복지부 고시 제2026-157호(2026-07-28).',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '보건복지부 고시 제2026-157호(2026-07-28)',
    sourceUrl: 'https://www.bokjiro.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
    featured: true,
  },
  {
    id: 'earned-income-tax-credit',
    category: '세금·소득',
    title: '근로장려금 확대',
    value: '최대 180 / 310 / 360만원',
    change: '단독 2,600 · 홑벌이 3,700 · 맞벌이 5,200만원 미만 (종전 2,200 / 3,200 / 4,400만원)',
    detail: '2027년 소득분부터 적용. 국회 본회의 2026-12-02 통과.',
    status: 'pending',
    statusNote: '국회 본회의 통과는 확인됐으나 법 공포 상태는 확인이 필요합니다.',
    effective: '2027년 소득분부터',
    sourceLabel: '2026-12-02 국회 본회의 통과 보도',
    sourceUrl: 'https://www.korea.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'job-search-allowance',
    category: '급여·노동',
    title: '구직촉진수당',
    value: '월 65만원',
    change: '월 60만원 → 월 65만원',
    detail: '고용정책심의위원회 2026-12-17 의결.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '고용정책심의위원회 2026-12-17',
    sourceUrl: 'https://www.moel.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'youth-first-pension',
    category: '복지·노후',
    title: '18세 생애 첫 국민연금 보험료',
    value: '1개월분 지원 (약 4.2만원)',
    change: '신설',
    detail: '국민연금법 제100조의5, 2027-01-01 시행.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '국민연금법 제100조의5',
    sourceUrl: 'https://www.nps.or.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'child-allowance-age',
    category: '출산·육아',
    title: '아동수당 연령 확대',
    value: '10세 미만',
    change: '9세 미만 → 10세 미만 (2028년 11세 → 2029년 12세 → 2030년 13세 미만)',
    detail: '아동수당법 부칙에 따른 단계적 확대. 2027년 7월 개편(아동기본수당) 전까지 적용되는 현행 제도의 연령 기준입니다.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '아동수당법 부칙',
    sourceUrl: 'https://www.bokjiro.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'application-reform',
    category: '출산·육아',
    title: '신청주의 개선 6법',
    value: '2027-01-21 시행',
    change: '첫만남이용권 자동 지급 등',
    detail: '2026-10-20 공포, 2027-01-21 시행.',
    status: 'confirmed',
    effective: '2027-01-21',
    sourceLabel: '정책브리핑 · 복지핏',
    sourceUrl: 'https://bokjifit.kr/guide/welfare-changes-2027',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'marriage-grant',
    category: '출산·육아',
    title: '혼인지원금 · 혼인세액공제 종료',
    value: '혼인지원금 100만원 (하반기)',
    change: '혼인세액공제 50만원은 2026-12-31 혼인신고분까지',
    detail: '2027년 혼인신고 부부에 현금 100만원 지급 예정(정부안·예산).',
    status: 'pending',
    statusNote: '정부안·예산 기준으로 세부 지급 기준은 미발표.',
    effective: '2027년 하반기 예정',
    sourceLabel: '정책브리핑 · 2027 예산',
    sourceUrl: 'https://www.korea.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'year-end-settlement',
    category: '세금·소득',
    title: '2026년 귀속 연말정산',
    value: '간소화 2027-01-15 개통',
    change:
      '국민성장펀드 소득공제 신설 · 자녀 1명당 신용카드 공제한도 +50만원 · 보육수당 비과세 월 20만원 등',
    detail: '공제신고서 제출 2027-02-01~02-28, 간소화 공제자료 조회는 1월 20일부터. 46종 자료 제공.',
    status: 'confirmed',
    effective: '2027-01~02',
    sourceLabel: '국세청 연말정산 신고안내(2026-12)',
    sourceUrl: 'https://www.nts.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'implant',
    category: '복지·노후',
    title: '65세 이상 임플란트 2개 건강보험 적용',
    value: '치아 없는 경우 2개',
    change: '신규 급여 적용',
    detail: '건강보험정책심의위원회 2026-09-08 의결.',
    status: 'confirmed',
    effective: '2027-01',
    sourceLabel: '건정심 2026-09-08 의결',
    sourceUrl: 'https://www.mohw.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'disability-pension',
    category: '복지·노후',
    title: '장애인연금 대상 확대',
    value: '장애의 정도가 심한 장애인 전체',
    change: '대상 범위 확대',
    detail: '2026-10-20 공포.',
    status: 'confirmed',
    effective: '2027-07-01',
    sourceLabel: '2026-10-20 공포',
    sourceUrl: 'https://www.mohw.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'long-term-care-benefit',
    category: '복지·노후',
    title: '장기요양 재가급여 월 한도액 인상',
    value: '1등급 +37만 8,500원',
    change: '월 한도액 인상',
    detail: '복지부 2026-10-30 발표.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '복지부 2026-10-30',
    sourceUrl: 'https://www.mohw.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'basic-pension',
    category: '복지·노후',
    title: '기초연금 소득구간 3단계 차등지급',
    value: '하위 30% 추가 지급',
    change: '현행 일률 지급 → 3단계 차등',
    detail: '예산은 확정됐으나 기초연금법 개정 전인 정부안입니다.',
    status: 'pending',
    statusNote: '예산 확정 · 기초연금법 개정 전 [정부안].',
    effective: '법 개정 후(미정)',
    sourceLabel: '2027 예산 확정 · 복지부',
    sourceUrl: 'https://www.mohw.go.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'youth-housing',
    category: '복지·노후',
    title: '청년 주거·자산·교통 지원',
    value: '청년월세 월 최대 20만원 등',
    change: '청년내일저축계좌 3만 5천명 확대 · K-패스 청소년 유형 신설',
    detail: '예산 확정, 세부 기준은 미발표.',
    status: 'pending',
    statusNote: '예산 확정 · 세부 기준 미발표.',
    effective: '2027년',
    sourceLabel: '2027 예산 확정',
    sourceUrl: 'https://www.korea.kr/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'ev-subsidy',
    category: '자동차',
    title: '전기차 구매보조금',
    value: '예산 2조 1,403억원 · 43만 대',
    change: '가격 기준 강화 예고: 5,000만원 미만 전액 · 5,000~8,000만원 50% · 8,000만원 이상 없음',
    detail: '2026-12-02 예산 확정. 세부 가격 기준은 예고 사항으로 연초 지침 확인이 필요합니다. 2027년 출고·등록 기준.',
    status: 'pending',
    statusNote: '예산 확정 · 세부 기준은 예고, 연초 지침 필요.',
    effective: '2027년',
    sourceLabel: '한국에너지공단 · EV DBs',
    sourceUrl: 'https://www.evdbs.com/info-table/tesla-info/ev-subsidy-2027-5000-line/',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'ev-tax',
    category: '자동차',
    title: '전기차 개별소비세 감면',
    value: '200만원',
    change: '300만원 → 200만원',
    detail: '세법 개정으로 확정. 전기차 취득세 감면 140만원은 2026-12-31 취득분까지이며, 2027년 감면 연장(90만원 또는 70만원) 개정안은 2026-12-24 기준 본회의 처리 대기 중입니다.',
    status: 'confirmed',
    effective: '2027-01-01',
    sourceLabel: '세법 개정 · 차계산소',
    sourceUrl: 'https://carcalckr.com/guide/acquisition-tax',
    checkedAt: POLICY_CHECKED_AT,
  },
  {
    id: 'holidays',
    category: '일정·휴일',
    title: '2027년 공휴일·연휴',
    value: '관공서 공휴일 72일 · 최장 10일 연휴',
    change: '대체공휴일 7일 · 3일 이상 연휴 10차례',
    detail:
      '주 5일제 기준 휴일 119일. 최장 연휴는 10월 2일~11일(연차 4일 사용 시 10일), 추석 9월 11일~19일(연차 2일, 9일), 설 2월 6일~14일(연차 3일, 9일).',
    status: 'confirmed',
    effective: '2027년',
    sourceLabel: '우주항공청 2027년 월력요항(2026-06-29)',
    sourceUrl: 'https://weekly.chosun.com/news/articleView.html?idxno=60458',
    checkedAt: POLICY_CHECKED_AT,
  },
];

/** 정책 변경 로그 (출처·기준 페이지에 표시) */
export const POLICY_LOG: { date: string; title: string; description: string }[] = [
  {
    date: '2027-01-01',
    title: '2027-01-01 시행 반영 — 아동수당법 해 넘김 · 재정경제부 「2027년부터 이렇게 달라집니다」 · 고용보험 시행령 공포',
    description:
      '2026-12-31 밤 국회는 필리버스터를 끝내고 일몰법 5건만 처리했고(나머지 3건은 자정을 넘겨 폐기), 아동수당법 개정안(의안 2224172)은 일몰법 합의 대상에 들지 못해 본회의에 오르지 못한 채 해를 넘겨 계류 중입니다(베이비뉴스 2027-01-01). 제440회 임시국회 회기는 2027-01-08까지로 자동 폐기되지 않으나 본회의 일정은 미정이며, 아이맞이지원금·아동기본수당은 표결 전까지 pending을 유지합니다. 같은 날 재정경제부 「2027년부터 이렇게 달라집니다」(2026-12-31)와 2026-12-31 관보 공포된 고용보험법 시행령(대통령령 제37052호)·보험료징수법 시행령(대통령령 제37053호)에 따라 최저임금 10,700원·국민연금 10%·건강보험 7.19% 동결·장기요양 0.9994%(대통령령 제37003호, 12-29 공포)·프리랜서 원천징수 2.2%·기준중위소득 +6.70%·실업급여 보험료율 2.0%가 2027-01-01 공식 시행에 들어갔습니다. 장기요양·고용보험 항목은 시행령 공포에 따라 확정(confirmed)으로 갱신했습니다. 참고: 1월 1~20일 출생아는 부모급여·아동수당 신청 절차가 필요합니다(자동 신청은 법률 제22101호 부칙상 2027-01-21 이후 출생아부터 적용). 상단 순서(최저임금 → 국민연금 → 아이맞이지원금 → 아동기본수당)는 유지했습니다.',
  },
  {
    date: '2026-12-30',
    title: '뉴스 반영 — 아동수당법 개정안 12-29 본회의 미상정·연내 처리 불투명',
    description:
      '12-29 국회 본회의에서 파병 연장 동의안 4건·일몰법 3건만 처리되고 나머지 일몰법 5건에 대한 필리버스터(12-31 자정까지 방침)로 아동수당법 개정안(의안 2224172)은 안건에 오르지 못했습니다(베이비뉴스 2026-12-29). 연내 처리 불투명, 임시국회 회기는 2027-01-08까지이며 아이맞이지원금·아동기본수당 상태는 표결 전까지 법 개정 대기(pending)를 유지합니다. 같은 날 2026-12-31 이전 출생아의 기존 아동수당도 월 20만원으로 올리는 개정안이 추가 발의됐으나(중도일보 2026-12-29) 미확정입니다. 상단 순서(최저임금 → 국민연금 → 아이맞이지원금 → 아동기본수당)는 유지했습니다.',
  },
  {
    date: '2026-12-27',
    title: '뉴스 연동 상단 업데이트 — 최저임금 10,700원 · 국민연금 10%',
    description:
      '2027-01-01 시행을 앞두고 최저임금·국민연금 보험료율 보도가 이어진 데 맞춰 주요 변경 하이라이트 순서를 최저임금 → 국민연금 → 아이맞이지원금 → 아동기본수당으로 올렸습니다(아시아경제 2026-12-27, CBS노컷뉴스 2026-12-26 보도 확인). 아동수당법 개정안은 12-23 본회의 정회·산회 후 12-29(화) 본회의가 예고돼 있으나 표결 여부는 미확정이라 상태 배지는 법 개정 대기를 유지했습니다.',
  },
  {
    date: '2026-12-25',
    title: '초기 데이터 구축 (기준일)',
    description:
      '1단계 시장조사(01-market-research.md)에서 [확인]한 2027년 제도 변경 항목과 양육지원급여 확정안을 반영했습니다. 아동수당법 개정안 본회의 의결, 우대지역 최종 목록, 세부 지급일은 확인되지 않아 해당 배지로 표시했습니다.',
  },
];

export interface SourceGroup {
  group: string;
  items: { label: string; url: string; note?: string }[];
}

/** 기준·출처 페이지용 출처 목록 (01-market-research.md 7절) */
export const SOURCE_GROUPS: SourceGroup[] = [
  {
    group: '2027 양육지원급여',
    items: [
      {
        label: '복지로 — 2027 양육지원급여 안내(2026-12-04)',
        url: 'https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/news/1310715_1114.html',
      },
      { label: '연합뉴스 — 2027 양육지원급여 보도(2026-12-22)', url: 'https://www.yna.co.kr/view/AKR20261221154600530' },
      {
        label: '인구전략위원회 — 2027 양육지원급여 Q&A',
        url: 'https://www.betterfuture.go.kr/home/kor/M916047858/board.do?act=detail&idx=3131',
      },
      { label: '복지핏 — 2027 달라지는 복지(2026-12-16)', url: 'https://bokjifit.kr/guide/welfare-changes-2027' },
      {
        label: '베이비뉴스 — 일몰법 5건 통과, 아동수당법은 해 넘겨(2027-01-01)',
        url: 'https://www.ibabynews.com/news/articleView.html?idxno=159345',
      },
      {
        label: '베이비뉴스 — 아동수당법 개정안 12-29 본회의 미상정·연내 처리 불투명(2026-12-29)',
        url: 'https://www.ibabynews.com/news/articleView.html?idxno=159194',
      },
      {
        label: '중도일보 — 2026년 출생아 아동수당 월 20만원 인상안 발의(미확정, 2026-12-29)',
        url: 'https://m.joongdo.co.kr/view.php?key=20261229010009648',
      },
    ],
  },
  {
    group: '급여·세금·4대보험',
    items: [
      {
        label: '2027 최저임금 고시(고용노동부)',
        url: 'https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19744',
      },
      {
        label: '소득세법 제129조 (2027-01-01 시행, 법률 제22151호)',
        url: 'https://www.law.go.kr/LSW/lsLinkProc.do?efYd=20270101&joNo=012900&lsNm=%EC%86%8C%EB%93%9D%EC%84%B8%EB%B2%95&mode=11',
      },
      { label: '세무법인 도유 — 프리랜서 원천징수 2.2% 해설(2026-12-16)', url: 'https://www.coketax.com/column-20261216-2351' },
      { label: '2027 4대보험 요율 정리(studygov)', url: 'https://studygov.kr/blog/20172-2027-4daebohum-yoyul-geunroja-budam/' },
      { label: '예원HR — 2027 4대보험 요율', url: 'https://www.yewonhr.com/salary-management/27%eb%85%84-4%eb%8c%80%eb%b3%b4%ed%97%98-%ec%9a%94%ec%9c%a8/' },
      {
        label: '아시아경제 — 2027년 달라지는 것들(최저임금 10,700원·국민연금 10%, 2026-12-27)',
        url: 'https://view.asiae.co.kr/article/2026122414595793021',
      },
      {
        label: 'CBS노컷뉴스 — 2027년부터 이렇게 달라집니다(2026-12-26)',
        url: 'https://www.nocutnews.co.kr/news/6627370',
      },
      {
        label: '대한민국 정책브리핑 — 재정경제부 「2027년부터 이렇게 달라집니다」(2026-12-31)',
        url: 'https://www.korea.kr/archive/expDocView.do?docId=42029&group=S',
      },
      { label: '국세청 보도참고자료 — 2026년 귀속 연말정산(2026-12-16)', url: 'https://www.nts.go.kr/' },
      { label: '정책브리핑 — 2026년 귀속 연말정산', url: 'https://www.korea.kr/multi/visualNewsView.do?newsId=148978195' },
    ],
  },
  {
    group: '복지·자동차·일정',
    items: [
      { label: '차계산소 — 자동차 취득세 안내(2026-12-09)', url: 'https://carcalckr.com/guide/acquisition-tax' },
      { label: 'EV DBs — 2027 전기차 보조금 5,000만원 기준(2026-12-23)', url: 'https://www.evdbs.com/info-table/tesla-info/ev-subsidy-2027-5000-line/' },
      { label: '한국에너지공단 — 친환경차 혜택', url: 'https://min24.energy.or.kr/xev/contents/benefit' },
      { label: '주간조선 — 2027 월력요항·연휴(2026-12-05)', url: 'https://weekly.chosun.com/news/articleView.html?idxno=60458' },
      { label: '파이낸셜뉴스 — 2027 연휴(2026-12-20)', url: 'https://www.fnnews.com/news/202612210611041602' },
    ],
  },
  {
    group: '무료 호스팅·분석 정책 (운영 근거)',
    items: [
      { label: 'Cloudflare Pages Limits', url: 'https://developers.cloudflare.com/pages/platform/limits/' },
      { label: 'Cloudflare Web Analytics', url: 'https://developers.cloudflare.com/web-analytics/about/' },
      {
        label: 'AdSense — 사이트 관리 변경 안내(공개 접미사 하위 주소)',
        url: 'https://support.google.com/adsense/answer/12170421',
      },
    ],
  },
];
