// 예시 데이터. 기온은 2월 대략적 평년 낮 최고기온(°C), 실제와 다를 수 있다.
// 비행시간은 저장하지 않고 거리로 계산한다(geo.js).

export const HOME = { code: "ICN", city: "인천", lat: 37.4602, lon: 126.4407, tz: "Asia/Seoul" };

export const TAGS = {
  history: "역사",
  architecture: "건축",
  art: "미술",
  city: "도시 탐방",
  food: "음식",
  beach: "바다",
  nature: "자연",
  nomad: "노마드",
};

// 홈 여행지 줄의 칩(입력 화면 여행 타입과 따로). 순서는 첫인상(노마드) → 조건(시간 → 돈) → 목적.
// ids는 그 칩에 나올 여행지를 앞에 올 순서대로 다 적는다(옆 칩끼리 첫 카드가 겹치지 않게).
// 기준(테스트로 확인): 노마드 = 태그 nomad, 주말+연차 = 비행 6시간 이하, 가성비 = 숙소 기본가 10만 원 이하,
// 맛집 투어 = 태그 food, 액티비티 = 등반·트레킹·스노클링 명소가 있는 곳(발리 바투르 산, 말라가 카미니토 델 레이,
// 하와이 다이아몬드 헤드·하나우마 베이, 스리랑카 시기리야·스리 파다, 시드니 본다이-쿠지 해안길·블루마운틴).
export const HOME_CHIPS = [
  { key: "nomad", label: "노마드", ids: ["chiangmai", "bali", "malaga", "austin", "vietnam"] },
  { key: "weekend", label: "주말+연차", ids: ["vietnam", "bangkok", "chiangmai"] },
  { key: "value", label: "가성비", ids: ["srilanka", "bali", "bangkok", "vietnam", "chiangmai"] },
  {
    key: "food",
    label: "맛집 투어",
    ids: [
      "bangkok",
      "rome",
      "lisbon",
      "vietnam",
      "malaga",
      "chiangmai",
      "austin",
      "barcelona",
      "andalusia",
      "hawaii",
      "bali",
    ],
  },
  { key: "activity", label: "액티비티", ids: ["hawaii", "malaga", "bali", "srilanka", "sydney"] },
];

// 여행지 하나는 js/destinations/<id>.js 파일 하나다(새 여행지는 _template.js 참고).
export { DESTINATIONS } from "./destinations/index.js";

// 가상 항공사(지어낸 이름). 실제 항공사·운항·가격과 무관하다. 경유 공항만 실제 공항이다.
const HUB = {
  IST: { code: "IST", city: "이스탄불", lat: 41.2753, lon: 28.7519, tz: "Europe/Istanbul" },
  DOH: { code: "DOH", city: "도하", lat: 25.2731, lon: 51.6081, tz: "Asia/Qatar" },
  AUH: { code: "AUH", city: "아부다비", lat: 24.433, lon: 54.6511, tz: "Asia/Dubai" },
  HEL: { code: "HEL", city: "헬싱키", lat: 60.3172, lon: 24.9633, tz: "Europe/Helsinki" },
  SIN: { code: "SIN", city: "싱가포르", lat: 1.3644, lon: 103.9915, tz: "Asia/Singapore" },
  HKG: { code: "HKG", city: "홍콩", lat: 22.308, lon: 113.9185, tz: "Asia/Hong_Kong" },
  LAX: { code: "LAX", city: "로스앤젤레스", lat: 33.9416, lon: -118.4085, tz: "America/Los_Angeles" },
  SFO: { code: "SFO", city: "샌프란시스코", lat: 37.6213, lon: -122.379, tz: "America/Los_Angeles" },
  DFW: { code: "DFW", city: "댈러스", lat: 32.8998, lon: -97.0403, tz: "America/Chicago" },
};

// 가상 항공사. 편명 코드는 OpenFlights 항공사 목록(ICAO 3글자)에 없는 것으로 골랐다(2026-12-12).
export const CARRIERS = {
  europe: [
    { code: "SUL", name: "Seoulstar Airlines", hub: null },
    { code: "NDL", name: "Nordlight Air", hub: HUB.HEL },
    { code: "SGW", name: "Silkgate Airways", hub: HUB.IST },
    { code: "GUC", name: "Gulf Crescent Air", hub: HUB.DOH },
    { code: "OWS", name: "Oasis Wings", hub: HUB.AUH },
  ],
  sea: [
    { code: "SUL", name: "Seoulstar Airlines", hub: null },
    { code: "LGO", name: "Lagoon Air", hub: null },
    { code: "SSR", name: "Straits Air", hub: HUB.SIN },
    { code: "JHA", name: "Jade Harbour Airlines", hub: HUB.HKG },
  ],
  oceania: [
    { code: "SUL", name: "Seoulstar Airlines", hub: null },
    { code: "SNR", name: "Southern Star Airways", hub: null },
    { code: "SSR", name: "Straits Air", hub: HUB.SIN },
  ],
  // 미국 본토(오스틴): 인천 직항이 없을 만한 도시라 미국 경유만.
  namerica: [
    { code: "SUL", name: "Seoulstar Airlines", hub: HUB.LAX },
    { code: "SNR", name: "Southern Star Airways", hub: HUB.SFO },
    { code: "JHA", name: "Jade Harbour Airlines", hub: HUB.DFW },
  ],
  // 태평양(하와이): 경유지가 엉뚱해지지 않게 직항 항공사만.
  pacific: [
    { code: "SUL", name: "Seoulstar Airlines", hub: null },
    { code: "LGO", name: "Lagoon Air", hub: null },
    { code: "SNR", name: "Southern Star Airways", hub: null },
  ],
};

// 숙소 종류. 이름은 각 여행지 파일의 stayNames(같은 순서), 없으면 {city}가 들어간 틀 이름.
export const STAY_TYPES = [
  {
    key: "snail",
    name: "달팽이 스테이 {city}",
    kind: "부티크 호텔",
    stars: 4,
    base: 1.0,
    score: 9.1,
    cancel: true,
    breakfast: true,
  },
  {
    key: "corner",
    name: "모퉁이집 {city}",
    kind: "게스트하우스",
    stars: 3,
    base: 0.62,
    score: 8.8,
    cancel: true,
    breakfast: false,
  },
  {
    key: "cloud",
    name: "구름다락 호텔 {city}",
    kind: "호텔",
    stars: 4,
    base: 0.8,
    score: 8.4,
    cancel: false,
    breakfast: true,
  },
  {
    key: "slow",
    name: "느린아침 아파트먼트 {city}",
    kind: "아파트",
    stars: 0,
    base: 0.9,
    score: 9.0,
    cancel: true,
    breakfast: false,
  },
  {
    key: "keeper",
    name: "등대지기 그랜드 {city}",
    kind: "호텔",
    stars: 5,
    base: 1.7,
    score: 9.3,
    cancel: true,
    breakfast: true,
  },
  {
    key: "wind",
    name: "바람길 호스텔 {city}",
    kind: "호스텔",
    stars: 0,
    base: 0.3,
    score: 8.1,
    cancel: false,
    breakfast: false,
  },
];

// 객실 종류. 숙소 기본 1박 요금에 곱한다.
export const ROOM_TYPES = [
  { key: "std", name: "스탠더드 더블룸", beds: "더블 침대 1개", size: 18, mult: 1, guests: 2 },
  { key: "twin", name: "슈피리어 트윈룸", beds: "싱글 침대 2개", size: 22, mult: 1.15, guests: 2 },
  { key: "suite", name: "발코니 주니어 스위트", beds: "킹 침대 1개", size: 34, mult: 1.6, guests: 2 },
];
export const HOSTEL_ROOMS = [
  { key: "dorm", name: "6인 도미토리 침대 1개", beds: "2층 침대 1개", size: 0, mult: 1, guests: 1 },
  { key: "private", name: "개인실", beds: "더블 침대 1개", size: 12, mult: 2.4, guests: 2 },
];

export const FACILITIES = {
  common: ["무료 Wi-Fi", "에어컨", "금연 객실"],
  hotel: ["24시간 프런트", "엘리베이터", "짐 보관"],
  apartment: ["주방", "세탁기", "발코니"],
  hostel: ["공용 주방", "사물함", "라운지"],
  luxury: ["수영장", "피트니스", "룸서비스", "공항 픽업(유료)"],
};

export const STAY_BASE_KRW = { europe: 170000, sea: 80000, oceania: 190000, pacific: 260000, namerica: 210000 };

// 피해 가고 싶은 수요 집중 기간(편집 가능한 예시). 음력 명절 날짜는 직접 확인해야 한다.
export const PEAKS = [
  { name: "설 연휴(확인 필요)", start: "2027-02-06", end: "2027-02-09" },
  { name: "삼일절 연휴", start: "2027-02-27", end: "2027-03-01" },
];
