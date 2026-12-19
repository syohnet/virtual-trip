// 거리·비행시간·시간대·링크 계산. 브라우저와 Node 둘 다에서 돈다.
const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

export function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat),
    dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// 가상 비행시간: 대권 거리의 1.1배(실제 항로는 돌아간다)를 시속 820km로, 이착륙 40분, 5분 단위.
export function flightMinutes(a, b) {
  return Math.round((((distanceKm(a, b) * 1.1) / 820) * 60 + 40) / 5) * 5;
}

// 시간대의 그 순간 UTC 오프셋(분).
export function tzOffsetMin(tz, ms) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
}

// "2027-02-15", "18:30" + 시간대 → UTC 밀리초.
export function zonedToUtc(date, time, tz) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let ms = guess - tzOffsetMin(tz, guess) * 60000;
  ms = guess - tzOffsetMin(tz, ms) * 60000; // DST 경계 보정
  return ms;
}

// UTC 밀리초 → 그 시간대의 {date: "YYYY-MM-DD", time: "HH:MM", weekday: 0-6}.
export function localParts(ms, tz) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
  });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, weekday: wd };
}

export function addDays(date, n) {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  const p = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((p(b) - p(a)) / 86400000);
}

export function weekdayOf(date) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function earthUrl(place) {
  if (place.lat != null && place.lon != null) {
    return `https://earth.google.com/web/@${place.lat},${place.lon},300a,1200d,35y,0h,60t,0r`;
  }
  return `https://earth.google.com/web/search/${encodeURIComponent(place.name)}`;
}

// 좌표로 찾으면 구글 지도에 좌표만 떠서 이름으로 찾는다. 명소는 영어 이름("이름, 도시"), 직접 넣은 곳은 이름+나라.
export function mapsUrl(place, where = "") {
  const q = place.en || [place.name, where].filter(Boolean).join(", "); // 문서 권장 형식: 장소 이름, 주소
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

// 같은 입력이면 같은 값을 내는 난수.
export function seeded(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
