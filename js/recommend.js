import { DESTINATIONS, HOME } from "./data.js";
import { flightMinutes } from "./geo.js";

const norm = (s) => s.toLowerCase().replace(/\s+/g, "");

// 가고 싶은 곳 한 개가 여행지의 어디와 맞는지. 없으면 null.
export function matchWish(dest, wish) {
  const w = norm(wish);
  if (!w) return null;
  const poi = dest.pois.find((p) => norm(p.name).includes(w) || w.includes(norm(p.name)));
  if (poi) return { type: "poi", poi };
  for (const s of [dest.name, dest.country, dest.airport.city]) {
    if (norm(s).includes(w) || w.includes(norm(s))) return { type: "place" };
  }
  return null;
}

// month: 여행 달(1~12). 따뜻한 곳은 그 달 평년 낮 최고기온으로 본다.
export function recommend({ tags = [], warm = false, nights = 7, wishes = [], month = 2 }, dests = DESTINATIONS) {
  return dests
    .map((d) => {
      const why = [];
      let score = 0;
      const shared = d.tags.filter((t) => tags.includes(t));
      score += shared.length * 2;
      if (shared.length) why.push("tags");
      if (warm) {
        const high = d.highs?.[month - 1] ?? d.febHigh;
        if (high >= 20) {
          score += 3;
          why.push("warm");
        } else if (high >= 15) score += 1;
        else score -= 2;
      }
      const hours = flightMinutes(HOME, d.airport) / 60;
      // 장거리는 길게, 가까운 곳은 짧게 가는 게 자연스럽다.
      if (hours > 8 && nights < 6) score -= 3;
      if (hours < 7 && nights > 10) score -= 1;
      const matched = wishes.map((w) => matchWish(d, w)).filter(Boolean);
      if (matched.length) {
        score += 10 * matched.length;
        why.push("wish");
      }
      return { dest: d, score, why, hours, matched };
    })
    .sort((a, b) => b.score - a.score || a.hours - b.hours);
}
