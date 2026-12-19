// 여행지 파일(js/destinations/*.js)에 빠진 칸이 없는지 확인한다. 새 여행지를 넣은 뒤 npm test.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { CARRIERS, HOME, HOME_CHIPS, STAY_BASE_KRW, STAY_TYPES, TAGS } from "../js/data.js";
import { flightMinutes } from "../js/geo.js";
import { DESTINATIONS } from "../js/destinations/index.js";
import { PHOTOS } from "../js/photos.js";

const root = new URL("../", import.meta.url);
const has = (path) => existsSync(new URL(path, root));

test("every destination file is listed in index.js", () => {
  const files = readdirSync(new URL("js/destinations/", root))
    .filter((f) => f.endsWith(".js") && !f.startsWith("_") && f !== "index.js" && f !== "poi.js")
    .map((f) => f.slice(0, -3))
    .sort();
  assert.deepEqual(DESTINATIONS.map((d) => d.id).sort(), files);
});

for (const d of DESTINATIONS) {
  test(`destination ${d.id}`, () => {
    assert.match(d.id, /^[a-z][a-z0-9-]*$/);
    for (const k of ["name", "country", "photo"]) assert.ok(d[k], `${k} 없음`);
    assert.ok(CARRIERS[d.region] && STAY_BASE_KRW[d.region], `region ${d.region}은 data.js에 없음`);
    assert.match(d.airport.code, /^[A-Z]{3}$/);
    assert.ok(d.airport.city && Number.isFinite(d.airport.lat) && Number.isFinite(d.airport.lon));
    assert.doesNotThrow(() => new Intl.DateTimeFormat("en", { timeZone: d.tz }), `시간대 ${d.tz}`);
    assert.ok(Number.isFinite(d.febHigh));
    assert.ok(d.highs?.length === 12 && d.highs.every(Number.isFinite), "월별 최고기온 highs 12개");
    assert.equal(d.highs[1], d.febHigh, "febHigh는 highs[1]과 같아야 함");
    for (const k of ["lows", "rain"]) assert.ok(d[k]?.length === 12 && d[k].every(Number.isFinite), `월별 ${k} 12개`);
    for (const t of d.tags) assert.ok(TAGS[t], `태그 ${t}`);
    assert.equal(d.stayNames.length, STAY_TYPES.length, "숙소 이름 개수");
    assert.ok(d.stayNames.every(Boolean), "빈 숙소 이름");
    assert.equal(d.sights.length, 4, "주요 관광지는 4곳");
    const names = d.pois.map((p) => p.name);
    // 앱(app.js)은 관광지 이름 안에 명소 이름이 들어 있으면 그 사진을 붙인다.
    for (const s of d.sights)
      assert.ok(
        names.some((n) => s.includes(n)),
        `주요 관광지 "${s}": 이 이름이 들어간 명소가 pois에 없음`,
      );
    assert.equal(new Set(names).size, names.length, "명소 이름 중복");
    for (const p of d.pois) {
      assert.ok(TAGS[p.kind], `${p.name}: 태그 ${p.kind}`);
      assert.ok(Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && (p.lat || p.lon), `${p.name}: 좌표`);
      assert.ok(p.note && p.photo, `${p.name}: 설명이나 사진 검색어 없음`);
      assert.match(p.en || "", /^[^,]+, .+/, `${p.name}: 지도용 영어 이름("이름, 도시") 없음`);
    }
    // 아래 둘은 스크립트를 돌리면 채워진다.
    assert.ok(
      PHOTOS[`hero:${d.id}`] && has(PHOTOS[`hero:${d.id}`].src),
      "큰 사진 없음: python3 scripts/fetch_photos.py",
    );
    for (const k of [`hero:${d.id}`, ...d.pois.map((p) => p.name)])
      if (PHOTOS[k])
        for (const dir of ["s", "m"])
          assert.ok(
            has(PHOTOS[k].src.replace(/^img\//, `img/${dir}/`)),
            `작은 사진 없음(${dir}, ${k}): python3 scripts/make_thumbs.py`,
          );
    assert.ok(
      ["flight", "stay", "plan"].every((k) => has(`s/${d.id}/${k}/index.html`) && has(`img/og/${d.id}-${k}.jpg`)),
      "공유 페이지 없음: python3 scripts/make_share_pages.py",
    );
  });
}

test("place names are unique across destinations (photo keys)", () => {
  const all = DESTINATIONS.flatMap((d) => d.pois.map((p) => p.name));
  assert.deepEqual(
    all.filter((n, i) => all.indexOf(n) !== i),
    [],
  );
});

test("home chips list exactly the destinations their rule picks, with different first cards side by side", () => {
  const ids = (f) =>
    DESTINATIONS.filter(f)
      .map((d) => d.id)
      .sort();
  const rule = {
    nomad: ids((d) => d.tags.includes("nomad")),
    weekend: ids((d) => flightMinutes(HOME, d.airport) <= 360),
    value: ids((d) => STAY_BASE_KRW[d.region] <= 100000),
    food: ids((d) => d.tags.includes("food")),
  };
  for (const c of HOME_CHIPS) {
    for (const id of c.ids)
      assert.ok(
        DESTINATIONS.some((d) => d.id === id),
        `${c.label}: unknown destination ${id}`,
      );
    assert.equal(new Set(c.ids).size, c.ids.length, `${c.label}: 중복`);
    if (rule[c.key]) assert.deepEqual([...c.ids].sort(), rule[c.key], `${c.label}: 기준과 다름`);
  }
  for (let k = 1; k < HOME_CHIPS.length; k++)
    assert.notEqual(HOME_CHIPS[k].ids[0], HOME_CHIPS[k - 1].ids[0], "옆 칩 첫 카드 겹침");
});
