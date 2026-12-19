// 가상 항공편. 같은 여행지·날짜면 늘 같은 결과.
import { CARRIERS, HOME } from "./data.js";
import { distanceKm, flightMinutes, localParts, seeded, zonedToUtc } from "./geo.js";

const DEP_TIMES = ["09:40", "11:20", "13:05", "18:30", "21:50", "23:55"];

function leg(from, fromTz, to, toTz, date, time, carrier, num, rnd) {
  const segs = [];
  let start = zonedToUtc(date, time, fromTz);
  const points = carrier.hub
    ? [
        [from, fromTz],
        [carrier.hub, carrier.hub.tz],
        [to, toTz],
      ]
    : [
        [from, fromTz],
        [to, toTz],
      ];
  let t = start;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, atz] = points[i],
      [b, btz] = points[i + 1];
    if (i > 0) t += (110 + Math.round(rnd() * 8) * 15) * 60000; // 환승 1시간 50분~3시간 50분
    const mins = flightMinutes(a, b);
    segs.push({
      flight: `${carrier.code} ${num + i}`,
      from: a.code,
      fromCity: a.city,
      to: b.code,
      toCity: b.city,
      dep: t,
      arr: t + mins * 60000,
      depTz: atz,
      arrTz: btz,
      minutes: mins,
    });
    t += mins * 60000;
  }
  return { segs, dep: segs[0].dep, arr: segs.at(-1).arr, stops: segs.length - 1 };
}

// 운임 종류. 이름·조건은 이 앱이 지어낸 것.
export const FARES = {
  economy: [
    {
      key: "light",
      name: "가볍게",
      mult: 1,
      bag: "기내 수하물 7kg만",
      seat: "좌석 지정 유료",
      change: "변경 불가",
      refund: "환불 불가",
      miles: "마일리지 25%",
    },
    {
      key: "basic",
      name: "기본",
      mult: 1.18,
      bag: "위탁 수하물 23kg 1개",
      seat: "일반 좌석 무료 지정",
      change: "변경 수수료 6만 원",
      refund: "환불 수수료 15만 원",
      miles: "마일리지 75%",
    },
    {
      key: "roomy",
      name: "넉넉히",
      mult: 1.45,
      bag: "위탁 수하물 23kg 2개",
      seat: "앞쪽 좌석 무료 지정",
      change: "변경 무료",
      refund: "환불 수수료 5만 원",
      miles: "마일리지 100%",
    },
  ],
  business: [
    {
      key: "biz",
      name: "비즈니스",
      mult: 3.4,
      bag: "위탁 수하물 32kg 2개",
      seat: "누워 가는 좌석",
      change: "변경 무료",
      refund: "환불 수수료 10만 원",
      miles: "마일리지 150%",
      lounge: true,
    },
    {
      key: "bizfree",
      name: "비즈니스 자유",
      mult: 4.1,
      bag: "위탁 수하물 32kg 2개",
      seat: "누워 가는 좌석",
      change: "변경 무료",
      refund: "환불 무료",
      miles: "마일리지 200%",
      lounge: true,
    },
  ],
};
export const CABINS = { economy: "일반석", business: "비즈니스석" };

// 한 방향(가는 편 out / 오는 편 back) 하루치 가상 항공편. 같은 여행지·날짜면 늘 같은 결과.
// 시드 고정 섞기(Fisher–Yates). 무작위 비교 함수로 sort 하면 브라우저 정렬 방식에 따라 결과가 바뀐다.
function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeLegs(dest, date, dir) {
  const rnd = seeded(`${dest.id}|${dir}|${date}`);
  const pool = shuffle(CARRIERS[dest.region], rnd).slice(0, 4);
  const km = distanceKm(HOME, dest.airport);
  const wd = new Date(`${date}T00:00:00Z`).getUTCDay();
  const busy = (dir === "out" ? [5, 6] : [0]).includes(wd) ? 1.12 : 1;
  const times = shuffle(DEP_TIMES, rnd);
  return pool.map((c, i) => {
    const num = 100 + Math.floor(rnd() * 400) * 2 + (dir === "back" ? 1 : 0);
    const l =
      dir === "out"
        ? leg(HOME, HOME.tz, dest.airport, dest.tz, date, times[i], c, num, rnd)
        : leg(dest.airport, dest.tz, HOME, HOME.tz, date, times[i], c, num, rnd);
    const base = Math.round(((90000 + km * 45) * (c.hub ? 0.82 : 1.12) * busy * (0.88 + rnd() * 0.35)) / 100) * 100;
    return { id: `${dir}-${date}-${c.code}${num}`, dir, date, carrier: c, leg: l, base };
  });
}

export function farePrice(option, cabin, fareKey) {
  const fare = FARES[cabin].find((f) => f.key === fareKey);
  return Math.round((option.base * fare.mult) / 100) * 100;
}
export const fromPrice = (option, cabin) => farePrice(option, cabin, FARES[cabin][0].key);
export const lowestOn = (dest, date, dir) => Math.min(...makeLegs(dest, date, dir).map((o) => o.base));

// 정렬: 추천(가격과 시간 섞음), 가격, 소요 시간, 출발 시각.
export function sortLegs(list, by) {
  const dur = (o) => o.leg.arr - o.leg.dep;
  const key =
    { price: (o) => o.base, time: dur, dep: (o) => o.leg.dep, best: (o) => o.base / 1000 + dur(o) / 60000 / 3 }[by] ||
    ((o) => o.base);
  return [...list].sort((a, b) => key(a) - key(b));
}

// 화면용: 출발/도착 현지 시각과 날짜 차이.
export function legSummary(l) {
  const d = localParts(l.dep, l.segs[0].depTz),
    a = localParts(l.arr, l.segs.at(-1).arrTz);
  return {
    depDate: d.date,
    depTime: d.time,
    arrDate: a.date,
    arrTime: a.time,
    minutes: Math.round((l.arr - l.dep) / 60000),
  };
}

// 좌석 번호. 장거리 기체에서 흔한 배치를 따른다.
// 일반석 3-4-3(A B C · D E F G · H J K, I는 쓰지 않음), 30~58열, 13열 없음.
// 비즈니스석 1-2-1(A · D G · K), 1~8열.
const ECO_LETTERS = "ABCDEFGHJK",
  BIZ_LETTERS = "ADGK";
export function seatFor(cabin, seed) {
  const r = seeded(seed);
  if (cabin === "business") return `${1 + Math.floor(r() * 8)}${BIZ_LETTERS[Math.floor(r() * 4)]}`;
  let row = 30 + Math.floor(r() * 29);
  if (row === 13) row = 14;
  return `${row}${ECO_LETTERS[Math.floor(r() * 10)]}`;
}

// 경유편은 구간마다 다른 좌석을 준다.
export function seatsFor(cabin, seed, n) {
  const out = [];
  for (let k = 0; out.length < n; k++) {
    const s = seatFor(cabin, `${seed}|${k}`);
    if (!out.includes(s)) out.push(s);
  }
  return out;
}
