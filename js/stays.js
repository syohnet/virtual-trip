import { FACILITIES, HOSTEL_ROOMS, ROOM_TYPES, STAY_BASE_KRW, STAY_TYPES } from "./data.js";
import { distanceKm, seeded } from "./geo.js";

const WORDS = [
  [9, "최고"],
  [8.6, "매우 좋음"],
  [8, "좋음"],
  [0, "괜찮음"],
];
export const scoreWord = (x) => WORDS.find(([min]) => x >= min)[1];

// 가상 숙소는 앞쪽 명소 세 곳 중 한 곳 근처(1km 안팎)에 둔다. 같은 여행지면 늘 같은 결과.
// 명소들의 한가운데에 두면 다낭·호이안처럼 명소가 떨어진 곳에서 어디서든 먼 자리가 나온다.
// rooms: 객실 수(총액에 곱함). near: 고른 명소가 있으면 거리·도보를 그 명소 기준으로.
export function makeStays(dest, nights, { rooms: count = 1, near: pick = null } = {}) {
  const rnd = seeded(`stay|${dest.id}`);
  const near = dest.pois.slice(0, 3);
  return STAY_TYPES.map((t, i) => {
    const anchor = near[i % near.length];
    const spot = { lat: anchor.lat + (rnd() - 0.5) * 0.016, lon: anchor.lon + (rnd() - 0.5) * 0.016 };
    const nightly = Math.round((STAY_BASE_KRW[dest.region] * t.base * (0.85 + rnd() * 0.4)) / 1000) * 1000;
    const closest = pick
      ? { p: pick, km: distanceKm(spot, pick) }
      : dest.pois.map((p) => ({ p, km: distanceKm(spot, p) })).sort((a, b) => a.km - b.km)[0];
    const hostel = t.kind === "호스텔";
    const rooms = (hostel ? HOSTEL_ROOMS : ROOM_TYPES).map((r) => {
      const per = Math.round((nightly * r.mult) / 1000) * 1000;
      return { ...r, nightly: per, total: per * nights * count };
    });
    const fac = [
      ...FACILITIES.common,
      ...(t.kind === "아파트" ? FACILITIES.apartment : hostel ? FACILITIES.hostel : FACILITIES.hotel),
      ...(t.stars >= 5 ? FACILITIES.luxury : []),
    ];
    return {
      id: `${dest.id}-${t.key}`,
      name: dest.stayNames?.[i] || t.name.replace("{city}", dest.airport.city),
      kind: t.kind,
      stars: t.stars,
      score: Math.round((t.score + (rnd() - 0.5) * 0.4) * 10) / 10,
      reviews: 120 + Math.floor(rnd() * 2400),
      cancel: t.cancel,
      breakfast: t.breakfast,
      facilities: fac,
      nightly,
      total: nightly * nights * count,
      rooms,
      lat: spot.lat,
      lon: spot.lon,
      centerKm: Math.round(distanceKm(spot, anchor) * 10) / 10,
      photo: anchor.name,
      nearest: closest.p.name,
      nearKm: Math.round(closest.km * 10) / 10,
      walkMin: Math.max(3, Math.round((closest.km / 4.5) * 60)),
    };
  });
}
