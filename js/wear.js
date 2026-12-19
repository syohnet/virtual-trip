// 달마다 옷차림. 여행지 파일의 월별 평년값(highs 낮 최고, lows 아침 최저, rain 강수량 mm)으로 만든다.
// 여행지마다 늘 붙는 말(사원 복장 등)은 wearNote. 기온 구간과 문구는 여기서만 고친다.

// 하루 평균((최고+최저)/2) 기준.
const BY_MEAN = [
  [27, "반소매, 반바지, 모자·선크림"],
  [23, "반소매, 얇은 긴팔"],
  [19, "반소매, 얇은 겉옷"],
  [15, "긴소매, 얇은 겉옷"],
  [11, "긴소매, 니트, 가벼운 외투"],
  [7, "니트, 코트"],
  [-99, "두꺼운 코트, 목도리"],
];

// month: 1~12. main은 입을 옷, notes는 아침 기온·복장 규정(화면에서 아래 작은 줄).
export function wearParts(d, month) {
  const i = month - 1,
    hi = d.highs[i],
    lo = d.lows?.[i],
    rain = d.rain?.[i];
  const parts = [BY_MEAN.find(([t]) => (hi + lo) / 2 >= t)[1]];
  if (d.tags.includes("beach") && hi >= 26) parts.push("수영복");
  if (rain >= 150) parts.push("우산·우비(비 많은 달)");
  else if (rain >= 80) parts.push("작은 우산");
  const notes = [];
  if (lo < 12 || (hi - lo >= 9 && lo < 16)) notes.push(`아침 최저 ${lo}°`);
  if (d.wearNote) notes.push(d.wearNote);
  return { main: parts.join(", "), notes };
}

export function wearFor(d, month) {
  const w = wearParts(d, month);
  return w.main + (w.notes.length ? ` (${w.notes.join(" · ")})` : "");
}
