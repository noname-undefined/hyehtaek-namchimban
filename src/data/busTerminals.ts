/**
 * 전국 시외·고속버스터미널 데이터 (번외 메뉴 — /bus-terminals/)
 *
 * 수집 원칙
 * 1) 터미널·지자체 공식 홈페이지와 공식 예매 포털(고속버스통합예매·티머니 시외버스·버스타고)에서
 *    직접 확인한 값만 기재한다. 블로그·위키·개인 정리 글은 사용하지 않는다.
 * 2) 공식 사이트가 로그인/동적 조회 전용이라 정적 시간표를 읽을 수 없는 노선·터미널은
 *    dataStatus 를 'portal_only' 로 두고 "공식 예매 사이트에서 실시간 조회 필요"로 표시한다.
 * 3) 모든 터미널·노선은 checkedAt(2026-12-26)과 sourceUrl 을 가진다.
 */

export type TerminalType = 'express' | 'intercity' | 'combined';
export type Region = 'capital' | 'chungcheong' | 'honam' | 'yeongnam' | 'gangwon';
export type DataStatus = 'timetable' | 'summary' | 'portal_only';

export interface BusRoute {
  /** 행선지(도착지) 이름 */
  destination: string;
  /** 고속버스 | 시외버스 */
  busType: 'express' | 'intercity';
  /** 첫차 출발 시각 (HH:MM) */
  firstBus?: string;
  /** 막차 출발 시각 (HH:MM) */
  lastBus?: string;
  /** 배차 간격 또는 하루 운행 횟수 */
  interval?: string;
  /** 소요시간 */
  duration?: string;
  /** 요금(등급별) */
  fare?: string;
  /** 전체 출발 시각 목록 (공식 시간표에 게시된 경우) */
  times?: string[];
  /** 등급·경유지·요일 운행 등 비고 */
  note?: string;
  /** 이 노선을 확인한 공식 URL */
  sourceUrl: string;
}

export interface ReferenceLink {
  label: string;
  url: string;
}

export interface BusTerminal {
  id: string;
  name: string;
  region: Region;
  regionLabel: string;
  type: TerminalType;
  typeLabel: string;
  city: string;
  address: string;
  phone?: string;
  officialUrl?: string;
  timetableUrl?: string;
  reservationUrls: ReferenceLink[];
  /** 공식 안내·공지 등 참고 링크 */
  references?: ReferenceLink[];
  /** 시간표·안내 확인일 (YYYY-MM-DD) */
  checkedAt: string;
  dataStatus: DataStatus;
  /** 터미널 수준 출처 이름·URL */
  sourceName: string;
  sourceUrl: string;
  /** 카드에 표시하는 요약·주의 안내 */
  summaryNote: string;
  routes: BusRoute[];
}

export interface BookingPortal {
  id: string;
  name: string;
  kind: 'express' | 'intercity';
  kindLabel: string;
  url: string;
  desc: string;
  note: string;
}

/** 버스 터미널 데이터 확인 기준일 */
export const BUS_TERMINALS_CHECKED_AT = '2026-12-26';

export const DATA_STATUS_META: Record<DataStatus, { label: string; badgeClass: string; description: string }> = {
  timetable: {
    label: '공식 시간표 수록',
    badgeClass: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    description: '터미널·지자체 공식 홈페이지에 게시된 출발시각·요금을 확인해 수록했습니다.',
  },
  summary: {
    label: '첫차·막차 확인',
    badgeClass: 'bg-sky-50 text-sky-800 ring-sky-200',
    description: '공식 안내문·시간표에서 확인한 일부 노선의 첫차·막차가 있고, 나머지 노선은 실시간 조회가 필요합니다.',
  },
  portal_only: {
    label: '실시간 조회 연결',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200',
    description: '공식 사이트가 동적 조회 전용이어서 정적 시간표를 수록하지 않고 공식 예매처로 연결합니다.',
  },
};

export const REGION_FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'capital', label: '수도권' },
  { value: 'chungcheong', label: '충청' },
  { value: 'honam', label: '호남' },
  { value: 'yeongnam', label: '영남' },
  { value: 'gangwon', label: '강원' },
] as const;

export const TYPE_FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'combined', label: '고속·시외 통합' },
  { value: 'express', label: '고속' },
  { value: 'intercity', label: '시외' },
] as const;

/** 공식 통합 예매·실시간 시간표 포털 3곳 */
export const BOOKING_PORTALS: BookingPortal[] = [
  {
    id: "kobus",
    name: "고속버스통합예매 (KOBUS)",
    kind: "express",
    kindLabel: "고속버스",
    url: "https://www.kobus.co.kr/main.do",
    desc: "전국 고속버스 시간표 조회·좌석 예매·예매확인/취소/변경. 고객센터 1644-9030.",
    note: "고속버스 등급(고속·우등·프리미엄·심야)별 요금과 잔여석을 실시간으로 확인합니다.",
  },
  {
    id: "txbus",
    name: "시외버스 통합예매 (티머니)",
    kind: "intercity",
    kindLabel: "시외버스",
    url: "https://txbus.t-money.co.kr/main.do",
    desc: "전국 시외버스 노선/운행정보 조회와 승차권 예매. 고객센터 1644-3070.",
    note: "원주·대전·유스퀘어 등 지자체·터미널 공식 홈페이지가 연결하는 시외버스 예매처입니다.",
  },
  {
    id: "bustago",
    name: "버스타고",
    kind: "intercity",
    kindLabel: "시외버스",
    url: "https://www.bustago.or.kr/newweb/kr/index.do",
    desc: "전국 시외버스 승차권 예매·운행정보 조회(실시간 잔여석).",
    note: "전주시외·청주시외·수원 등 공식 홈페이지가 연결하는 시외버스 예매처입니다.",
  },
];

/** 전국 시외·고속버스터미널 목록 (권역별 주요 거점) */
export const BUS_TERMINALS: BusTerminal[] = [
  {
    id: "anyang",
    name: "안양 시외버스 정류장",
    region: "capital",
    regionLabel: "수도권",
    type: "intercity",
    typeLabel: "시외",
    city: "경기도 안양시",
    address: "경기도 안양시 (안양 시외버스 정류장 · 킹덤웨딩홀 앞 — 안양시 공식 교통정보 기준)",
    officialUrl: "https://anyang.go.kr/tour/contents.do?key=1874",
    timetableUrl: "https://www.bustago.or.kr/newweb/kr/index.do",
    reservationUrls: [
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "summary",
    sourceName: "안양시 문화관광 교통정보 / 전주시외버스터미널 공식 시간표",
    sourceUrl: "https://anyang.go.kr/tour/contents.do?key=1874",
    summaryNote: "안양시 공식 교통정보 페이지는 \"안양 시외버스 정류장(킹덤웨딩홀 앞)\"을 시외버스 정류장으로 안내하고 예매를 버스타고로 연결합니다. 정류장 자체의 전체 시간표는 시외버스 공식 예매처(버스타고)에서 조회해야 하며, 아래 노선은 전주시외버스공용터미널 공식 홈페이지에 게시된 안양행 시간표입니다.",
    routes: [
      {
        destination: "전주(전주시외버스공용터미널)",
        busType: "intercity",
        firstBus: "08:05",
        lastBus: "18:20",
        interval: "하루 4회",
        duration: "약 2시간 40분",
        fare: "일반 19,700원 / 우등 25,300원",
        times: [
          "08:05", "12:05", "16:00", "18:20",
        ],
        note: "전주 출발 기준(전주시외 공식 시간표). 08:05편은 세종시·세종청사 경유 우등. 안양 출발 전주행 시간은 버스타고에서 확인.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%95%88%EC%96%91.htm",
      },
    ],
  },
  {
    id: "suwon",
    name: "수원버스터미널 (수원종합버스터미널)",
    region: "capital",
    regionLabel: "수도권",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "경기도 수원시 권선구",
    address: "경기도 수원시 권선구 경수대로 270",
    phone: "1688-5455",
    officialUrl: "https://www.buspia.co.kr/terminal/suwon/main.php",
    timetableUrl: "https://www.buspia.co.kr/terminal/suwon/intro.php",
    reservationUrls: [
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
    ],
    references: [
      { label: "공식 공지 — 청주행 속리산 연장 운행 안내(2026-12-22)", url: "https://www.buspia.co.kr/terminal/suwon/notice.php?seq=121" },
      { label: "터미널 소개·승차홈 안내", url: "https://www.buspia.co.kr/terminal/suwon/intro.php" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "수원버스터미널 공식 홈페이지 (터미널 소개·FAQ)",
    sourceUrl: "https://www.buspia.co.kr/terminal/suwon/intro.php",
    summaryNote: "수원버스터미널 공식 FAQ는 시외직행노선 운행정보를 ARS 1688-5455 또는 버스타고, 고속버스 노선은 코버스(티머니GO)에서 실시간 확인하도록 안내합니다. 공식 공지(2026-12-22) — 수원-청주행 시외버스가 2026-12-23부터 속리산까지 연장 운행(수원 08:28·14:16, 버스타고 조회). 공식 승차홈 안내 — 시외 2~21번 홈(광양·울산, 강릉·원주, 청주, 대전청사·유성, 부산동부·마산·창원·대구서부, 경주·포항, 전주·세종시·군산·익산 등), 고속 23~25번 홈(광주, 진주·여수·순천, 목포·해남·완도·삼척·동해). 공식 정적 시간표는 제공되지 않아 실시간 조회 링크로 안내합니다.",
    routes: [],
  },
  {
    id: "seongnam",
    name: "성남종합버스터미널",
    region: "capital",
    regionLabel: "수도권",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "경기도 성남시 분당구",
    address: "경기도 성남시 분당구 성남대로925번길 16 (야탑동, 테마폴리스)",
    phone: "1644-2689",
    officialUrl: "https://www.newseongnamterminal.com/",
    timetableUrl: "https://www.newseongnamterminal.com/reserve/info.aspx",
    reservationUrls: [
      { label: "고속버스통합예매 (진주·마산·진해·창원·부산·동대구·전주·광주)", url: "https://www.kobus.co.kr/main.do" },
      { label: "티머니 시외버스 (그 외 시외노선)", url: "https://txbus.t-money.co.kr/main.do" },
    ],
    references: [
      { label: "공식 공지 — 성남터미널 정상 영업 개시 안내(2025-03-12부터 ㈜NSP 운영)", url: "https://www.newseongnamterminal.com/customer/notice_content.aspx?code=notice&snum=3" },
      { label: "공식 예약 안내(고속·시외 예매처 구분)", url: "https://www.newseongnamterminal.com/reserve/info.aspx" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "성남종합터미널 공식 홈페이지 (예약안내·승차홈 안내)",
    sourceUrl: "http://www.newseongnamterminal.com/reserve/info.aspx",
    summaryNote: "성남종합터미널 공식 안내 — 고속버스(진주·마산·진해·창원·부산·동대구·전주·광주)는 고속버스통합예매(kobus), 그 외 시외노선은 티머니 시외버스(txbus)에서 배차시간을 조회합니다. 공식 공지(2025-03-28)에 따르면 성남터미널은 2025-03-12부터 ㈜NSP(엔에스피)가 운영·관리 주체로 정상 영업을 재개했습니다. 공식 승차홈 안내 — 고속 1~6번 홈(진주, 마산·진해·창원, 부산, 동대구, 전주, 광주), 시외 7~20번 홈(속초·양양·원통, 양평·홍천·춘천, 동해·삼척·원주, 강릉, 제천·당진·서산·태안, 청주, 대전청사·유성·세종, 대전복합, 천안·아산·공주·논산, 군산·순천·여수·동광양, 문경·점촌·상주·영주·안동, 구미·김해·경주·포항·울산, 인천).",
    routes: [],
  },
  {
    id: "cheonan",
    name: "천안종합터미널",
    region: "chungcheong",
    regionLabel: "충청",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "충청남도 천안시 동남구",
    address: "충청남도 천안시 동남구 만남로 43",
    phone: "041-640-6400",
    officialUrl: "http://www.cheonanterminal.co.kr/",
    timetableUrl: "http://www.cheonanterminal.co.kr/board",
    reservationUrls: [
      { label: "고속버스통합예매 (서울경부·서울남부·인천·광주·속초·거제)", url: "https://www.kobus.co.kr/main.do" },
      { label: "티머니 시외버스 (인천공항·동서울·대전복합·서해안·용인·성남 등)", url: "https://txbus.t-money.co.kr/main.do" },
    ],
    references: [
      { label: "천안종합터미널 공식 운행 공지사항", url: "https://www.cheonanterminal.co.kr/board" },
      { label: "시외/고속버스 요금 조정 안내(10/1~)", url: "https://www.cheonanterminal.co.kr/board/23163" },
      { label: "9월 시외 운행시간 조정 안내", url: "https://www.cheonanterminal.co.kr/board/22692" },
      { label: "천안-통영 운행 재개 안내(9/21~)", url: "https://www.cheonanterminal.co.kr/board/22674" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "천안종합터미널 공식 홈페이지 (운행 공지사항·예매 안내)",
    sourceUrl: "http://www.cheonanterminal.co.kr/",
    summaryNote: "천안종합터미널 공식 홈페이지 안내 — 고속버스(서울경부·서울남부·인천·광주·속초·거제)는 고속버스통합예매(kobus), 시외버스(인천공항·동서울·대전복합·서해안·용인·성남 외 전국노선)는 티머니 시외버스(txbus)에서 조회합니다. 고속 승차장(백화점 왼편 별도 건물)과 시외터미널(백화점 건물 지하 1층)이 분리 운영됩니다. 공식 \"운행 공지사항\" 최신 게시물 — 시외/고속버스 요금 조정 안내(10/1~, 2026-09-27), 9월 시외 운행시간 조정 안내(2026-08-31), 천안-통영 운행 재개 안내(9/21~, 2026-08-30). 세부 시각·요금은 예매처에서 확인하세요.",
    routes: [],
  },
  {
    id: "cheongju",
    name: "청주시외버스터미널",
    region: "chungcheong",
    regionLabel: "충청",
    type: "intercity",
    typeLabel: "시외",
    city: "충청북도 청주시 흥덕구",
    address: "충청북도 청주시 흥덕구 가경동 1449 (주)청주여객터미널",
    phone: "ARS 1688-4321 / 고객센터 1655-4321",
    officialUrl: "http://cjterminal.com/",
    timetableUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
    reservationUrls: [
      { label: "청주여객터미널 공식 홈페이지 (배차정보조회·인터넷 예약)", url: "http://cjterminal.com/" },
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "timetable",
    sourceName: "청주여객터미널 공식 홈페이지 배차정보조회 (출발지 청주터미널)",
    sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
    summaryNote: "청주여객터미널 공식 홈페이지의 배차정보조회(출발지 청주터미널, 2026-12-26 확인)에서 받은 노선별 출발시각·등급·요금입니다. 소요시간·거리는 공식 노선정보 기준이며, 공식 안내에 따라 일부 노선은 운행시간이 수시로 변경·결행될 수 있어 출발 전 공식 배차조회 또는 예매처에서 재확인하세요. 공식 사이트는 HTTPS 인증서 오류가 있어 http://cjterminal.com 으로 접속해 확인했습니다. 청주고속버스터미널은 별도 운영되며 이 카드에는 시외버스터미널만 수록했습니다.",
    routes: [
      {
        destination: "서울 남부(남서울)",
        busType: "intercity",
        firstBus: "06:30",
        lastBus: "22:00",
        duration: "1시간 30분",
        fare: "우등 14,000 원 / 심야우등 16,800 원",
        times: [
          "06:30", "07:10", "07:50", "08:30", "09:30", "10:30", "11:10", "11:50", "12:10", "12:50", "13:30", "14:10", "14:50", "15:30",
          "16:30", "17:00", "18:00", "19:00", "22:00",
        ],
        note: "경유: 경부고속도로. 등급·요금: 우등 14,000 원 / 심야우등 16,800 원. 하루 19회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "서울 동서울",
        busType: "intercity",
        firstBus: "06:00",
        lastBus: "21:00",
        duration: "1시간 40분",
        fare: "우등 14,000 원",
        times: [
          "06:00", "06:30", "07:00", "07:40", "08:00", "08:20", "08:40", "09:00", "09:20", "09:40", "10:00", "10:20", "10:40", "11:00",
          "11:20", "11:40", "12:20", "12:40", "13:00", "13:40", "14:00", "14:40", "15:00", "15:20", "15:40", "16:40", "17:00", "17:20",
          "18:20", "18:40", "19:00", "19:20", "19:40", "20:30", "21:00",
        ],
        note: "경유: 중부고속도로. 등급·요금: 우등 14,000 원. 하루 35회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "서울 강남(센트럴시티)",
        busType: "intercity",
        firstBus: "06:40",
        lastBus: "21:00",
        duration: "1시간 40분",
        fare: "우등 14,000 원",
        times: [
          "06:40", "07:30", "08:00", "08:40", "09:10", "09:40", "10:00", "10:20", "10:40", "11:00", "11:20", "12:00", "12:40", "13:10",
          "13:40", "14:10", "14:40", "15:00", "15:20", "15:40", "16:00", "16:20", "17:00", "17:40", "18:20", "18:50", "19:30", "20:10",
          "21:00",
        ],
        note: "경유: 경부고속도로. 등급·요금: 우등 14,000 원. 하루 29회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "대전",
        busType: "intercity",
        firstBus: "06:20",
        lastBus: "22:00",
        duration: "50분",
        fare: "우등 6,800 원 / 일반 5,200 원 / 심야일반 6,200 원",
        times: [
          "06:20", "06:48", "07:04", "07:14", "07:21", "07:31", "07:51", "08:11", "08:46", "09:11", "09:21", "09:56", "10:11", "11:01",
          "11:21", "11:46", "12:04", "12:21", "12:26", "12:45", "12:56", "13:06", "13:34", "14:09", "14:22", "14:42", "14:45", "15:13",
          "15:31", "15:51", "16:11", "16:26", "16:46", "17:09", "17:19", "17:34", "18:04", "18:14", "18:39", "18:54", "19:19", "19:27",
          "19:42", "20:01", "20:21", "20:45", "21:04", "21:30", "22:00",
        ],
        note: "경유: 사창정차장, 남청주정류소, 경부고속도로. 등급·요금: 우등 6,800 원 / 일반 5,200 원 / 심야일반 6,200 원. 하루 49회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "유성",
        busType: "intercity",
        firstBus: "06:15",
        lastBus: "19:30",
        duration: "1시간",
        fare: "우등 7,300 원 / 일반 5,600 원",
        times: [
          "06:15", "07:20", "07:50", "08:00", "08:55", "09:20", "09:35", "10:20", "10:50", "11:25", "11:55", "12:20", "13:05", "13:20",
          "14:00", "14:30", "15:00", "15:35", "15:55", "16:15", "16:45", "17:10", "17:55", "18:40", "19:30",
        ],
        note: "경유: 사창정차장, 남청주정류소. 등급·요금: 우등 7,300 원 / 일반 5,600 원. 하루 25회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "수원",
        busType: "intercity",
        firstBus: "07:04",
        lastBus: "20:10",
        duration: "1시간 30분",
        fare: "우등 12,700 원 / 일반 9,800 원",
        times: [
          "07:04", "07:16", "08:04", "08:52", "09:16", "10:04", "10:28", "11:16", "11:28", "11:40", "12:28", "13:16", "13:40", "13:52",
          "14:16", "14:40", "15:04", "16:04", "16:28", "16:52", "17:04", "18:04", "18:28", "19:04", "19:16", "20:10",
        ],
        note: "경유: 경부고속도로, 신갈, 영통, 아주대. 등급·요금: 우등 12,700 원 / 일반 9,800 원. 하루 26회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "안양",
        busType: "intercity",
        firstBus: "07:30",
        lastBus: "18:00",
        duration: "1시간 40분",
        fare: "우등 15,500 원",
        times: [
          "07:30", "12:10", "16:40", "18:00",
        ],
        note: "경유: 경부고속도로, 의왕. 등급·요금: 우등 15,500 원. 하루 4회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "인천",
        busType: "intercity",
        firstBus: "06:30",
        lastBus: "20:20",
        duration: "1시간 50분",
        fare: "우등 16,600 원",
        times: [
          "06:30", "07:10", "08:40", "09:40", "10:20", "11:00", "12:20", "13:35", "14:10", "14:40", "15:20", "16:00", "16:40", "17:20",
          "18:20", "19:20", "20:20",
        ],
        note: "경유: 경부고속도로. 등급·요금: 우등 16,600 원. 하루 17회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "인천공항 T1·T2",
        busType: "intercity",
        firstBus: "03:10",
        lastBus: "19:10",
        duration: "2시간 10분",
        fare: "우등 31,100 원 / 프리미엄 33,700 원",
        times: [
          "03:10", "03:40", "04:15", "05:00", "05:30", "06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "10:00", "10:30",
          "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:30", "18:30",
          "19:10",
        ],
        note: "경유: 경부고속도로, 인천공항1터미널. 등급·요금: 우등 31,100 원 / 프리미엄 33,700 원. 하루 29회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "전주",
        busType: "intercity",
        firstBus: "07:20",
        lastBus: "19:30",
        duration: "2시간 10분",
        fare: "우등 17,400 원 / 일반 13,400 원",
        times: [
          "07:20", "07:50", "08:55", "09:35", "10:20", "10:50", "11:25", "11:55", "12:20", "13:20", "14:00", "14:30", "15:00", "15:35",
          "15:55", "16:45", "17:10", "18:40", "19:30",
        ],
        note: "경유: 사창정차장, 남청주정류소, 유성. 등급·요금: 우등 17,400 원 / 일반 13,400 원. 하루 19회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "익산(이리)",
        busType: "intercity",
        firstBus: "09:20",
        lastBus: "17:55",
        duration: "2시간 10분",
        fare: "일반 13,800 원",
        times: [
          "09:20", "13:05", "16:15", "17:55",
        ],
        note: "경유: 사창정차장, 남청주정류소, 유성, 익산(이리), 대야. 등급·요금: 일반 13,800 원. 하루 4회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "동대구",
        busType: "intercity",
        firstBus: "07:00",
        lastBus: "19:00",
        duration: "3시간",
        fare: "우등 22,900 원",
        times: [
          "07:00", "10:00", "12:30", "14:00", "15:10", "16:30", "18:00", "19:00",
        ],
        note: "경유: 사창정차장, 남청주정류소, 구미. 등급·요금: 우등 22,900 원. 하루 8회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "천안",
        busType: "intercity",
        firstBus: "06:30",
        lastBus: "20:53",
        duration: "50분",
        fare: "일반 4,300 원 / 우등 5,600 원",
        times: [
          "06:30", "07:15", "07:23", "07:50", "08:25", "09:00", "09:35", "10:10", "10:55", "11:20", "11:50", "12:15", "12:50", "13:26",
          "14:00", "14:35", "15:00", "15:30", "15:45", "16:08", "16:35", "17:15", "17:50", "18:15", "18:40", "19:00", "19:15", "19:35",
          "19:55", "20:15", "20:53",
        ],
        note: "경유: 경부고속도로. 등급·요금: 일반 4,300 원 / 우등 5,600 원. 하루 31회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "원주(직통)",
        busType: "intercity",
        firstBus: "07:40",
        lastBus: "18:05",
        duration: "1시간 40분",
        fare: "일반 12,100 원",
        times: [
          "07:40", "10:05", "11:50", "13:35", "15:25", "16:05", "18:05",
        ],
        note: "경유: 중부고속도로, 영동고속도로. 등급·요금: 일반 12,100 원. 하루 7회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "강릉",
        busType: "intercity",
        firstBus: "09:20",
        lastBus: "18:20",
        duration: "3시간",
        fare: "우등 27,400 원",
        times: [
          "09:20", "14:10", "18:20",
        ],
        note: "경유: 영동고속도로. 등급·요금: 우등 27,400 원. 하루 3회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "춘천",
        busType: "intercity",
        firstBus: "10:05",
        lastBus: "18:05",
        duration: "3시간 40분",
        fare: "일반 23,700 원",
        times: [
          "10:05", "15:25", "16:05", "18:05",
        ],
        note: "경유: 중부고속도로, 영동고속도로, 원주(직통), 횡성, 공근, 홍천. 등급·요금: 일반 23,700 원. 하루 4회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "마산",
        busType: "intercity",
        firstBus: "10:00",
        lastBus: "19:30",
        duration: "3시간 10분",
        fare: "일반 22,100 원",
        times: [
          "10:00", "15:00", "19:30",
        ],
        note: "경유: 사창정차장, 남청주정류소, 마산. 등급·요금: 일반 22,100 원. 하루 3회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
      {
        destination: "창원",
        busType: "intercity",
        firstBus: "10:00",
        lastBus: "19:30",
        duration: "3시간 20분",
        fare: "일반 23,300 원",
        times: [
          "10:00", "15:00", "19:30",
        ],
        note: "경유: 사창정차장, 남청주정류소, 마산. 등급·요금: 일반 23,300 원. 하루 3회.",
        sourceUrl: "http://cjterminal.com/main/sub.html?pageCode=25",
      },
    ],
  },
  {
    id: "daejeon",
    name: "대전복합터미널",
    region: "chungcheong",
    regionLabel: "충청",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "대전광역시 동구",
    address: "대전광역시 동구 동서대로 1689번길 30",
    phone: "1688-3300 / 예매 문의 1668-3300",
    officialUrl: "https://djbusterminal.co.kr/",
    timetableUrl: "https://djbusterminal.co.kr/reservation",
    reservationUrls: [
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
      { label: "티머니 시외버스 (시외버스)", url: "https://txbus.t-money.co.kr/main.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "대전복합터미널(주) 공식 홈페이지 (승차권 예매·승차홈 안내)",
    sourceUrl: "https://djbusterminal.co.kr/boarding",
    summaryNote: "대전복합터미널 공식 홈페이지는 고속버스 승차권을 고속버스통합예매(kobus), 시외버스를 티머니 시외버스(txbus)로 연결합니다. 공식 승차홈 안내 — 고속 02번 인천, 03번 광주, 04번 전주, 05번 동서울, 06~08번 서울경부 / 시외 14번 인천공항, 15번 용인·하남·고양·서울남부, 16번 의정부·이천·춘천·여주, 17번 안산·안성·안양, 18번 성남·부천, 19번 천안, 20번 수원·오산, 21번 마산·창원·양산·해운대, 25번 무주·남원·광양·여수, 31번 강릉·삼척·원주·속초·춘천, 32번 청주·남청주 등. 공식 정적 시간표는 제공되지 않아 실시간 조회 링크로 안내합니다.",
    routes: [],
  },
  {
    id: "jeonju-intercity",
    name: "전주시외버스공용터미널",
    region: "honam",
    regionLabel: "호남",
    type: "intercity",
    typeLabel: "시외",
    city: "전북특별자치도 전주시 덕진구",
    address: "전북특별자치도 전주시 덕진구 가리내로 30",
    phone: "ARS 1688-1745",
    officialUrl: "http://www.jbexpress.co.kr/",
    timetableUrl: "http://www.jbexpress.co.kr/html/service/rpoint.htm",
    reservationUrls: [
      { label: "버스타고 (시외버스 예매)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
      { label: "티머니 시외버스 (전주시 공식 안내 연결)", url: "https://txbus.t-money.co.kr/main.do" },
    ],
    references: [
      { label: "전주시 공식 관광 안내 — 시외버스(티머니 시외버스 예매 연결)", url: "https://tour.jeonju.go.kr/index.jeonju?menuCd=DOM_000000106001002000" },
      { label: "전주시외버스터미널 공식 노선 안내(행선지 목록)", url: "http://www.jbexpress.co.kr/html/service/rpoint.htm" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "timetable",
    sourceName: "전주시외버스터미널 공식 홈페이지 노선 안내 (행선지별 시간표)",
    sourceUrl: "http://www.jbexpress.co.kr/html/service/rpoint.htm",
    summaryNote: "전주시외버스터미널 공식 홈페이지(jbexpress.co.kr) 노선 안내의 행선지별 시간표입니다(2026-12-26 확인). 도로 정체 시 소요시간이 달라질 수 있고, 등급·경유지·요일 운행 여부는 각 노선 비고를 확인하세요. 승차권 예매는 버스타고와 티머니 시외버스에서 합니다. 전북고속 홈페이지는 HTTP 구형 사이트라 접속이 느리거나 불안정할 수 있으며, 전주시 공식 시외버스 안내는 티머니 시외버스(txbus) 예매로 연결됩니다.",
    routes: [
      {
        destination: "서울 남부(서울남부)",
        busType: "intercity",
        firstBus: "05:45",
        lastBus: "21:15",
        interval: "하루 39회 (배차 약 15~30분)",
        duration: "약 2시간 40분",
        fare: "우등 19,000원 / 일반 16,000원",
        times: [
          "05:45", "06:05", "06:25", "06:45", "07:05", "07:35", "08:05", "08:25", "08:45", "09:05", "09:25", "09:45", "10:05", "10:25",
          "10:45", "11:05", "11:25", "11:45", "12:15", "12:45", "13:15", "13:45", "14:15", "14:45", "15:05", "15:25", "15:45", "16:15",
          "16:45", "17:15", "17:45", "18:15", "18:45", "19:05", "19:25", "19:45", "20:15", "20:45", "21:15",
        ],
        note: "등급: 우등·일반 혼합. 전주터미널 출발 기준이며 호남제일문 탑승 불가 안내.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%84%9C%EC%9A%B8(%EB%82%A8%EB%B6%80).htm",
      },
      {
        destination: "광주(유·스퀘어)",
        busType: "intercity",
        firstBus: "06:40",
        lastBus: "19:45",
        interval: "하루 6회",
        duration: "약 1시간 30분",
        fare: "일반 8,600원 / 우등 12,500원",
        times: [
          "06:40", "09:20", "10:20", "15:55", "18:20", "19:45",
        ],
        note: "출발시간에 따라 경유지(완산동, 효자동, 혁신)가 다릅니다. 승차홈 12번.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EA%B4%91%EC%A3%BC.htm",
      },
      {
        destination: "부산서부(사상)",
        busType: "intercity",
        firstBus: "07:10",
        lastBus: "22:30",
        interval: "하루 13회",
        duration: "약 3시간 (직통)",
        fare: "일반 22,600원 / 우등 29,400원 / 프리미엄 38,200원 / 심야우등 35,300원",
        times: [
          "07:10", "08:10", "09:10", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "22:30",
        ],
        note: "2026.12.1.(화)부터 변경 시행. 07:10편 월요일만, 12:00·16:00편 금·토·일만 운행.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EB%B6%80%EC%82%B0%EC%84%9C%EB%B6%80.htm",
      },
      {
        destination: "수원",
        busType: "intercity",
        firstBus: "08:20",
        lastBus: "18:10",
        interval: "하루 9회",
        duration: "약 2시간 40분",
        fare: "일반 17,100원 / 우등 22,200원",
        times: [
          "08:20", "10:00", "12:40", "14:00", "14:35", "15:40", "16:20", "17:30", "18:10",
        ],
        note: "일부 편 완주혁신도시·세종시·세종청사 경유. 승차홈 03번.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%88%98%EC%9B%90.htm",
      },
      {
        destination: "대구서부(서부정류장)",
        busType: "intercity",
        firstBus: "07:20",
        lastBus: "20:10",
        interval: "하루 12회",
        duration: "약 2시간 30분",
        fare: "일반 16,300원 / 우등 21,200원",
        times: [
          "07:20", "08:00", "09:20", "10:20", "12:50", "14:10", "15:50", "17:30", "17:40", "18:30", "19:30", "20:10",
        ],
        note: "08:00·17:30편은 진안·장계·거창 경유 완행. 승차홈 14번(거창 방면).",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EB%8C%80%EA%B5%AC%EC%84%9C%EB%B6%80.htm",
      },
      {
        destination: "인천국제공항 T1·T2",
        busType: "intercity",
        firstBus: "01:00",
        lastBus: "17:10",
        interval: "하루 22회",
        duration: "약 3시간 30분",
        fare: "우등 32,000원 / 심야 34,000원",
        times: [
          "01:00", "01:30", "02:00", "02:20", "03:00", "03:30", "04:00", "04:30", "05:30", "06:30", "07:00", "08:00", "09:20", "10:00",
          "11:00", "12:00", "13:00", "14:00", "14:30", "15:20", "16:20", "17:10",
        ],
        note: "01:00~04:00편은 심야우등. 06:30·10:00편은 혁신도시 경유(호남제일문 미경유). 승차홈 19번.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%9D%B8%EC%B2%9C%EA%B5%AD%EC%A0%9C%EA%B3%B5%ED%95%AD.htm",
      },
      {
        destination: "청주",
        busType: "intercity",
        firstBus: "07:05",
        lastBus: "19:10",
        interval: "하루 19회",
        duration: "약 2시간 10분",
        fare: "일반 13,400원 / 우등 17,400원",
        times: [
          "07:05", "08:40", "09:10", "09:45", "10:20", "10:50", "11:20", "11:55", "12:25", "13:00", "13:40", "14:10", "14:45", "15:20",
          "15:50", "16:50", "17:30", "18:00", "19:10",
        ],
        note: "전 편 유성·남청주 경유. 승차홈 13번.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%B2%AD%EC%A3%BC.htm",
      },
      {
        destination: "익산(익산역 방면)",
        busType: "intercity",
        firstBus: "06:15",
        lastBus: "22:50",
        interval: "시간대별 분 단위 배차 (하루 약 60회)",
        duration: "약 40분",
        fare: "일반 4,000원 / 심야 4,800원",
        times: [
          "06:15", "06:30", "06:35", "06:50", "07:00", "07:15", "07:25", "07:35", "07:45", "07:55", "08:05", "08:15", "08:30", "08:40",
          "08:50", "09:03", "09:30", "10:05", "10:33", "11:00", "11:20", "11:40", "12:10", "12:40", "13:00", "13:20", "13:55", "14:30",
          "15:00", "15:20", "15:35", "15:45", "16:05", "16:25", "16:50", "17:15", "17:30", "17:50", "18:15", "18:40", "19:05", "19:35",
          "20:05", "20:35", "21:00", "21:30", "22:00", "22:50",
        ],
        note: "공식 시간표는 시간대별 분 단위로 게시됩니다(위 목록은 06~22시 게시 분을 펼친 것). 22:00·22:50은 심야. 승차홈 16번(익산/익산역).",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%9D%B5%EC%82%B0.htm",
      },
      {
        destination: "강릉",
        busType: "intercity",
        firstBus: "09:05",
        lastBus: "16:40",
        interval: "하루 2회",
        duration: "약 4시간 30분",
        fare: "우등 45,200원",
        times: [
          "09:05", "16:40",
        ],
        note: "유성·청주북부 경유 우등. 승차홈 05번.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EA%B0%95%EB%A6%89.htm",
      },
      {
        destination: "안양",
        busType: "intercity",
        firstBus: "08:05",
        lastBus: "18:20",
        interval: "하루 4회",
        duration: "약 2시간 40분",
        fare: "일반 19,700원 / 우등 25,300원",
        times: [
          "08:05", "12:05", "16:00", "18:20",
        ],
        note: "08:05편은 세종시·세종청사 경유 우등. 승차홈 03번.",
        sourceUrl: "http://www.jbexpress.co.kr/html/service/%EC%95%88%EC%96%91.htm",
      },
    ],
  },
  {
    id: "jeonju-express",
    name: "전주고속버스터미널",
    region: "honam",
    regionLabel: "호남",
    type: "express",
    typeLabel: "고속",
    city: "전북특별자치도 전주시 덕진구",
    address: "전북특별자치도 전주시 덕진구 가리내로 70",
    phone: "1668-1600",
    officialUrl: "https://www.usquare.co.kr/kor/terminal/jeonju.do",
    timetableUrl: "https://www.kobus.co.kr/main.do",
    reservationUrls: [
      { label: "고속버스통합예매 (출발지 전주)", url: "https://www.kobus.co.kr/main.do" },
    ],
    references: [
      { label: "전주시 공식 관광 안내 — 고속버스", url: "https://tour.jeonju.go.kr/index.jeonju?menuCd=DOM_000000106001001000" },
      { label: "유·스퀘어 공식 지방터미널 안내 — 전주고속버스터미널", url: "https://www.usquare.co.kr/kor/terminal/jeonju.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "금호터미널 유·스퀘어 공식 지방 터미널 안내 (전주터미널)",
    sourceUrl: "https://www.usquare.co.kr/kor/terminal/jeonju.do",
    summaryNote: "전주고속버스터미널은 금호터미널(유·스퀘어) 공식 지방 터미널 안내에서 주소(가리내로 70)·대표안내전화 1668-1600을 확인했습니다. 고속버스 시간표와 예매는 고속버스통합예매(kobus)에서 출발지 \"전주\"로 조회합니다. 전주시외버스공용터미널(가리내로 30)과 인접해 있어 승차 터미널을 구분해야 합니다. 전주시 공식 관광 안내의 고속버스 페이지에서도 고속버스 시간 조회·예매를 안내합니다.",
    routes: [],
  },
  {
    id: "iksan",
    name: "익산공용버스터미널 (익산시외·고속버스터미널 통합)",
    region: "honam",
    regionLabel: "호남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "전북특별자치도 익산시",
    address: "전북특별자치도 익산시 익산대로 52 (평화동)",
    officialUrl: "https://www.iksan.go.kr/",
    timetableUrl: "https://www.iksan.go.kr/resource/www/file/incheon_airport_timeline(2025.6.05).pdf",
    reservationUrls: [
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
      { label: "티머니 시외버스 (인천공항 등)", url: "https://txbus.t-money.co.kr/main.do" },
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
    ],
    references: [
      { label: "익산시 보도자료 — 고속버스터미널·시외버스터미널 통합 운영(2022-12-30)", url: "https://www.iksan.go.kr/board/post/view.do?boardUid=ff80808199dd1d7d0199e1532f0c0a24&postUid=e9fb3810e42c402ca690e9fd6da6af76" },
      { label: "익산시 공식 안내문 — 익산·대야·군산 ~ 인천국제공항 증회 운행 PDF(2025-06-05)", url: "https://www.iksan.go.kr/resource/www/file/incheon_airport_timeline(2025.6.05).pdf" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "summary",
    sourceName: "익산시 공식 보도자료(통합 운영) · 익산시 공식 안내문(인천공항 증회 PDF)",
    sourceUrl: "https://www.iksan.go.kr/resource/www/file/incheon_airport_timeline(2025.6.05).pdf",
    summaryNote: "익산시 공식 보도자료(2022-12-30)에 따르면 2023-01-01부터 평화동 익산고속버스터미널이 폐업하고 고속버스 노선(서울 센트럴시티·정안휴게소·인천 등)이 익산시외버스터미널로 통합되어, 지금은 한 터미널에서 고속·시외버스를 함께 운영합니다. 아래 인천공항 노선은 익산시 공식 안내문(2025-07-01부터 15회→17회 증회)에서 확인한 시간표·할인요금이고, 그 밖의 노선 시간표는 공식 페이지에서 확인되지 않아 시외버스는 버스타고·티머니, 고속버스는 고속버스통합예매(kobus)에서 실시간 조회해야 합니다. (익산시 시외버스터미널 안내 링크 iksan.go.kr은 현재 404 응답)",
    routes: [
      {
        destination: "인천공항 T1·T2",
        busType: "intercity",
        firstBus: "00:05",
        lastBus: "14:50",
        interval: "하루 17회",
        duration: "익산 기준 약 3시간 35분~4시간 15분 (T1 03:40~18:25 / T2 04:00~18:45 도착)",
        fare: "고급 41,700원(할인) / 고급심야 50,000원(할인) — 정상 45,200원 / 54,200원",
        times: [
          "00:05", "00:30", "01:00", "01:30", "02:00", "02:30", "03:00", "03:30", "04:30", "06:20", "07:10", "08:00", "09:20", "10:30",
          "11:35", "13:00", "14:50",
        ],
        note: "익산시 공식 안내문(2025.7.1.부터 15회→17회 증회) 기준. 인터넷·모바일 예매는 버스타고·티머니GO(txbus).",
        sourceUrl: "https://www.iksan.go.kr/resource/www/file/incheon_airport_timeline(2025.6.05).pdf",
      },
    ],
  },
  {
    id: "gwangju",
    name: "광주종합버스터미널 (유·스퀘어)",
    region: "honam",
    regionLabel: "호남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "전남광주통합특별시 서구",
    address: "전남광주통합특별시 서구 무진대로 904",
    phone: "062-360-8114",
    officialUrl: "https://www.usquare.co.kr/kor/index.do",
    timetableUrl: "https://www.usquare.co.kr/kor/usquare/reservation.do?mode=reservationList&srCategoryId1=9",
    reservationUrls: [
      { label: "유·스퀘어 공식 승차권 예약 (행선지·시간표 조회)", url: "https://www.usquare.co.kr/kor/usquare/reservation.do?mode=reservationList&srCategoryId1=9" },
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
      { label: "버스타고 (인천공항)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
    ],
    references: [
      { label: "유·스퀘어 공식 지방터미널 안내(목포·순천·여수·전주고속 등)", url: "https://www.usquare.co.kr/kor/terminal/etc.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "유·스퀘어(광주종합버스터미널) 공식 홈페이지",
    sourceUrl: "https://www.usquare.co.kr/kor/usquare/reservation.do?mode=reservationList&srCategoryId1=9",
    summaryNote: "유·스퀘어 공식 홈페이지의 승차권 예약 화면에서 출발지·도착지·날짜를 선택해 시간표를 조회합니다(전화 예약 불가). 공식 예약 행선지 목록에는 서울·강릉·고양백석·부산(노포동)·부산사상(서부산)·대전·전주·목포·여수·순천·경주·포항·울산·진주·창원·춘천·인천공항 등 전국 주요 도시가 포함됩니다. 고속버스 예매는 고속버스통합예매(kobus)로 연결됩니다. 금호터미널 지방터미널 안내(usquare.co.kr/kor/terminal/etc.do)에서 목포·전주고속·순천·여수·해남·공주·군산·논산·포항·순창 터미널의 주소·대표전화를 함께 확인할 수 있습니다.",
    routes: [],
  },
  {
    id: "suncheon",
    name: "순천종합버스터미널",
    region: "honam",
    regionLabel: "호남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "전라남도 순천시",
    address: "전라남도 순천시 장천3길 13 (장천동 18-22)",
    phone: "1666-6563 / 070-4841-1429",
    officialUrl: "https://www.suncheon.go.kr/kr/geography/0005/",
    timetableUrl: "https://www.suncheon.go.kr/kr/geography/0005/",
    reservationUrls: [
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "순천시청 공식 홈페이지 시외/고속버스정보 (최종 수정 2026-01-27)",
    sourceUrl: "https://www.suncheon.go.kr/kr/geography/0005/",
    summaryNote: "순천시 공식 시외/고속버스정보 — 순천 종합버스터미널은 서울(강남)·인천·인천공항·성남·수원·전주·남원·대구·부산·목포·완도·진도·여수·해남·고흥·진주·광주 등 35여 개 노선을 하루 580회 운행합니다. 고속버스는 고속버스통합예매(kobus), 시외버스는 버스타고에서 조회합니다.",
    routes: [],
  },
  {
    id: "yeosu",
    name: "여수종합버스터미널",
    region: "honam",
    regionLabel: "호남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "전라남도 여수시",
    address: "전라남도 여수시 좌수영로 268",
    phone: "ARS 1666-6977",
    officialUrl: "https://www.usquare.co.kr/kor/terminal/yeosu.do",
    timetableUrl: "https://www.usquare.co.kr/kor/terminal/yeosu.do",
    reservationUrls: [
      { label: "유·스퀘어 공식 승차권 예약 (행선지·시간표 조회)", url: "https://www.usquare.co.kr/kor/usquare/reservation.do?mode=reservationList&srCategoryId1=9" },
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "금호터미널 유·스퀘어 공식 지방 터미널 안내 (여수터미널)",
    sourceUrl: "https://www.usquare.co.kr/kor/terminal/yeosu.do",
    summaryNote: "여수종합버스터미널은 금호터미널(유·스퀘어) 공식 지방 터미널 안내에서 주소(좌수영로 268)와 ARS 1666-6977을 확인했습니다. 시간표·예매는 유·스퀘어 공식 승차권 예매 화면과 고속버스통합예매(kobus)에서 조회합니다.",
    routes: [],
  },
  {
    id: "mokpo",
    name: "목포종합버스터미널",
    region: "honam",
    regionLabel: "호남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "전남광주통합특별시 목포시",
    address: "전남광주통합특별시 목포시 영산로 525",
    phone: "1544-6886",
    officialUrl: "https://www.usquare.co.kr/kor/terminal/etc.do",
    timetableUrl: "https://www.usquare.co.kr/kor/usquare/reservation.do?mode=reservationList&srCategoryId1=9",
    reservationUrls: [
      { label: "유·스퀘어 공식 승차권 예약 (행선지·시간표 조회)", url: "https://www.usquare.co.kr/kor/usquare/reservation.do?mode=reservationList&srCategoryId1=9" },
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "금호터미널 유·스퀘어 공식 지방터미널 안내 (목포터미널)",
    sourceUrl: "https://www.usquare.co.kr/kor/terminal/etc.do",
    summaryNote: "목포종합버스터미널은 금호터미널(유·스퀘어) 공식 지방터미널 안내에서 주소(영산로 525)와 대표안내전화 1544-6886을 확인했습니다. 시간표·예매는 유·스퀘어 공식 승차권 예약 화면과 고속버스통합예매(kobus)에서 조회합니다.",
    routes: [],
  },
  {
    id: "dongdaegu",
    name: "동대구터미널 (동대구역 복합환승센터)",
    region: "yeongnam",
    regionLabel: "영남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "대구광역시 동구",
    address: "대구광역시 동구 동부로 149",
    phone: "ARS 1666-3700",
    officialUrl: "https://www.daegu.go.kr/tra/index.do?menu_id=00000365",
    timetableUrl: "https://www.daegu.go.kr/tra/index.do?menu_id=00000365",
    reservationUrls: [
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
      { label: "티머니 시외버스 (시외버스)", url: "https://txbus.t-money.co.kr/main.do" },
    ],
    references: [
      { label: "대구광역시 고속/시외버스 터미널 안내(공식)", url: "https://www.daegu.go.kr/tra/index.do?menu_id=00000365" },
      { label: "대구교통종합정보 — 고속·시외버스 터미널 현황", url: "https://car.daegu.go.kr/metro/metrobus/" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "대구광역시 분야별 교통 — 고속/시외버스 터미널 안내",
    sourceUrl: "https://www.daegu.go.kr/tra/index.do?menu_id=00000365",
    summaryNote: "대구광역시 공식 고속/시외버스 터미널 안내 — 동대구터미널(동대구역 복합환승센터 내) 소재지 대구 동구 동부로 149(신천동), 버스시간 안내 ARS 1666-3700. 예매는 고속버스 코버스(kobus), 시외버스 버스타고·티머니 시외버스로 연결됩니다. 같은 안내에서 서대구고속버스터미널은 동대구터미널 출발 노선의 경유지(출발시간은 동대구 기준)로 설명합니다. 대구광역시 교통종합정보에는 경주·포항·울산·울진·강릉·속초·청통·방어진·영덕·영해·삼척·동해 등 시외 노선 방면이 소개되어 있습니다.",
    routes: [],
  },
  {
    id: "busan",
    name: "부산종합버스터미널 (노포동)",
    region: "yeongnam",
    regionLabel: "영남",
    type: "express",
    typeLabel: "고속",
    city: "부산광역시 금정구",
    address: "부산광역시 금정구 중앙대로 2238",
    phone: "051-508-9200~4 / 안내 1577-9956",
    officialUrl: "http://www.bxt.co.kr/",
    timetableUrl: "http://www.bxt.co.kr/route_info.html",
    reservationUrls: [
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "부산종합버스터미널(주) 공식 홈페이지 운행노선 안내",
    sourceUrl: "http://www.bxt.co.kr/route_info.html",
    summaryNote: "부산종합버스터미널(주) 공식 운행노선 안내 기준 고속버스 노선입니다. 그 밖의 노선(시외)은 부산동부버스터미널(1688-9969, www.dbterminal.co.kr) 또는 부산서부버스터미널(1577-8301)로 안내됩니다. 시간표·예매는 고속버스통합예매(kobus)에서 조회합니다. (공식 사이트는 HTTP·인증서 주의 — 접속이 안 되면 고속버스통합예매(kobus)에서 조회)",
    routes: [
      {
        destination: "서울경부",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "동서울",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "인천",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "성남",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "용인(신갈·기흥역)",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "대전(유성복합)",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "청주",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "서산",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "홍성",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "광주(유·스퀘어)",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "여수",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
      {
        destination: "동대구",
        busType: "express",
        note: "공식 운행노선 안내에 수록된 고속버스 행선지(시간표는 코버스에서 조회).",
        sourceUrl: "http://www.bxt.co.kr/route_info.html",
      },
    ],
  },
  {
    id: "changwon",
    name: "창원종합버스터미널",
    region: "yeongnam",
    regionLabel: "영남",
    type: "combined",
    typeLabel: "고속·시외 통합",
    city: "경상남도 창원시 성산구",
    address: "경상남도 창원시 성산구 원이대로 450",
    phone: "시외 1688-5090 / 055-711-5000 · 고속 055-288-0303",
    officialUrl: "http://www.cwsisul.or.kr/_chbustu/index.php",
    timetableUrl: "http://www.cwsisul.or.kr/_chbustu/index.php",
    reservationUrls: [
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
      { label: "티머니 시외버스 (시외버스)", url: "https://txbus.t-money.co.kr/main.do" },
      { label: "버스타고 (시외버스)", url: "https://www.bustago.or.kr/newweb/kr/index.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "창원시설공단 공식 창원종합버스터미널 / 창원관광 고속·시외버스 운행안내",
    sourceUrl: "http://www.cwsisul.or.kr/_chbustu/index.php",
    summaryNote: "창원시설공단 공식 창원종합버스터미널 페이지(주소·전화번호·매표소 안내)와 창원관광 공식 고속/시외버스 운행안내를 확인했습니다. 고속버스는 서울·동서울·성남 방면, 시외버스는 부산·김해·양산·울산·경주·청주·대전·인천·함안·진주·밀양·대구·고성·통영·사천·남해 방면을 운행합니다. 예매·시간표는 고속버스통합예매(kobus)와 시외버스 예매처에서 조회합니다.",
    routes: [],
  },
  {
    id: "wonju",
    name: "원주시외버스터미널 (원주종합버스터미널)",
    region: "gangwon",
    regionLabel: "강원",
    type: "intercity",
    typeLabel: "시외",
    city: "강원특별자치도 원주시",
    address: "강원특별자치도 원주시 서원대로 171",
    phone: "033-738-9119",
    officialUrl: "http://its.wonju.go.kr/expbus/terminal.do",
    timetableUrl: "https://txbus.t-money.co.kr/main.do",
    reservationUrls: [
      { label: "티머니 시외버스 (시외버스 노선검색·예매)", url: "https://txbus.t-money.co.kr/main.do" },
      { label: "고속버스통합예매 (고속버스)", url: "https://www.kobus.co.kr/main.do" },
    ],
    checkedAt: "2026-12-26",
    dataStatus: "portal_only",
    sourceName: "원주시 교통정보센터 공식 시외버스 터미널안내",
    sourceUrl: "http://its.wonju.go.kr/expbus/terminal.do",
    summaryNote: "원주시 교통정보센터 공식 시외버스 터미널안내에서 주소(강원특별자치도 원주시 서원대로 171)와 TEL 033-738-9119를 확인했습니다. 시외버스 노선 검색·승차권 예매는 원주시 교통정보센터가 연결하는 티머니 시외버스(txbus)에서, 고속버스(서울경부·광주·동대구 등)는 원주시 교통정보센터 고속버스 메뉴의 예매처에서 조회합니다. (원주시 교통정보센터는 http://its.wonju.go.kr 로 접속)",
    routes: [],
  },
];

/** 공식 예매처에서 실시간으로 확인하지 않으면 안 되는 안내 문구 */
export const REALTIME_LOOKUP_NOTICE = '공식 예매 사이트에서 실시간 조회 필요';

/** 해당 터미널의 예매처 목록을 라벨 문자열로 요약 */
export function portalLabels(portal: BookingPortal): string {
  return portal.kind === 'express' ? '고속버스' : '시외버스';
}

/** 권역별 터미널 수 */
export function countByRegion(terminals: BusTerminal[] = BUS_TERMINALS): Record<string, number> {
  return terminals.reduce<Record<string, number>>((acc, t) => {
    acc[t.region] = (acc[t.region] ?? 0) + 1;
    return acc;
  }, {});
}

/** 시간표가 수록된 노선 수 */
export function countTimetableRoutes(terminals: BusTerminal[] = BUS_TERMINALS): number {
  return terminals.reduce((sum, t) => sum + t.routes.filter((r) => r.firstBus || (r.times && r.times.length > 0)).length, 0);
}
