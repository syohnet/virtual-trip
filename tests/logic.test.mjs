import test from "node:test";
import assert from "node:assert/strict";
import { DESTINATIONS, HOME } from "../js/data.js";
import { distanceKm, flightMinutes, localParts, zonedToUtc, earthUrl } from "../js/geo.js";
import { recommend } from "../js/recommend.js";
import { FARES, farePrice, fromPrice, legSummary, makeLegs, sortLegs } from "../js/flights.js";
import { makeStays } from "../js/stays.js";
import { makePlan } from "../js/plan.js";
import { wearFor } from "../js/wear.js";

const dest = (id) => DESTINATIONS.find((d) => d.id === id);

test("distance and flight time are plausible", () => {
  const km = distanceKm(HOME, dest("rome").airport);
  assert.ok(km > 8800 && km < 9200, `ICN-FCO ${km}`);
  const m = flightMinutes(HOME, dest("bangkok").airport);
  assert.ok(m > 330 && m < 420, `ICN-BKK ${m}`);
});

test("time zone conversion round-trips", () => {
  const ms = zonedToUtc("2027-02-15", "18:30", "Asia/Seoul");
  assert.equal(new Date(ms).toISOString(), "2027-02-15T09:30:00.000Z");
  assert.deepEqual(localParts(ms, "Europe/Rome"), { date: "2027-02-15", time: "10:30", weekday: 1 });
  // across DST start in Europe (2027-03-28)
  const d = zonedToUtc("2027-03-28", "12:00", "Europe/Madrid");
  assert.equal(localParts(d, "Europe/Madrid").time, "12:00");
});

test("recommend uses tags, warmth and wishes", () => {
  const warm = recommend({ tags: ["beach"], warm: true, nights: 7 });
  assert.ok(["vietnam", "sydney", "bangkok", "srilanka", "chiangmai"].includes(warm[0].dest.id));
  const wish = recommend({ tags: [], wishes: ["알람브라"] });
  assert.equal(wish[0].dest.id, "andalusia");
  assert.ok(wish[0].why.includes("wish"));
});

test("legs are deterministic per direction and date, max one stop", () => {
  const d = dest("andalusia");
  const a = makeLegs(d, "2027-02-15", "out"),
    b = makeLegs(d, "2027-02-15", "out");
  assert.deepEqual(
    a.map((o) => o.id),
    b.map((o) => o.id),
  );
  assert.equal(a.length, 4);
  assert.ok(a.every((o) => o.leg.stops <= 1 && o.leg.arr > o.leg.dep));
  assert.equal(legSummary(a[0].leg).depDate, "2027-02-15");
  const back = makeLegs(d, "2027-02-26", "back");
  assert.ok(back.every((o) => o.leg.segs.at(-1).to === "ICN"));
  const sorted = sortLegs(a, "price");
  assert.ok(sorted[0].base <= sorted.at(-1).base);
});

test("fares climb from light economy to flexible business", () => {
  const o = makeLegs(dest("rome"), "2027-02-15", "out")[0];
  const prices = [
    ...FARES.economy.map((f) => farePrice(o, "economy", f.key)),
    ...FARES.business.map((f) => farePrice(o, "business", f.key)),
  ];
  assert.deepEqual(
    prices,
    [...prices].sort((x, y) => x - y),
  );
  assert.equal(fromPrice(o, "economy"), prices[0]);
});

test("stays are near the first sights and priced per night", () => {
  const st = makeStays(dest("rome"), 10);
  assert.equal(st.length, 6);
  assert.ok(
    DESTINATIONS.every(
      (d) =>
        new Set(makeStays(d, 3).map((x) => x.name)).size === 6 && !makeStays(d, 3).some((x) => x.name.includes("{")),
    ),
  );
  assert.ok(st.every((s) => s.total === s.nightly * 10 && s.walkMin < 120 && s.score <= 10));
  assert.ok(st.every((s) => s.rooms.every((r) => r.total === r.nightly * 10)));
});

test("plan puts wishes first and leaves flight days empty", () => {
  const p = makePlan(dest("rome"), {
    outDate: "2027-02-15",
    retDate: "2027-02-26",
    arriveDate: "2027-02-16",
    arriveTime: "06:00",
    returnDepTime: "21:00",
    wishes: ["판테온", "카프리 섬"],
  });
  assert.equal(p.days[0].kind, "flight-out");
  assert.equal(p.days.at(-1).kind, "flight-back");
  const all = p.days.flatMap((d) => d.items);
  assert.equal(all[0].name, "판테온");
  assert.equal(all[1].name, "카프리 섬");
  assert.ok(all[1].custom);
  assert.match(earthUrl(all[1]), /earth\.google\.com\/web\/search\//);
  assert.match(earthUrl(all[0]), /@41\.8986,12\.4769/);
  // spread out: no stay day is empty while sights remain, and no day has more than 3
  const stay = p.days.filter((d) => d.kind === "stay" || d.kind === "arrive");
  assert.ok(stay.every((d) => d.items.length <= 3));
  assert.ok(stay.filter((d) => d.items.length === 0).length <= 1);
});

test("each destination lists four sights from its plan places and what to wear", () => {
  for (const d of DESTINATIONS) {
    assert.equal(d.sights.length, 4, d.id);
    assert.ok(
      d.sights.every((x) => d.pois.some((p) => x.includes(p.name))),
      d.id,
    );
    for (let m = 1; m <= 12; m++) assert.ok(wearFor(d, m).length > 0, `${d.id} ${m}월`);
  }
});

test("좌석 번호는 실제 배치 안에서 나온다", async () => {
  const { seatFor } = await import("../js/flights.js");
  for (let i = 0; i < 300; i++) {
    const e = seatFor("economy", `e${i}`),
      b = seatFor("business", `b${i}`);
    assert.match(e, /^(3\d|4\d|5[0-8])[ABCDEFGHJK]$/);
    assert.match(b, /^[1-8][ADGK]$/);
  }
  assert.equal(seatFor("economy", "x"), seatFor("economy", "x"));
  const { seatsFor } = await import("../js/flights.js");
  for (let i = 0; i < 200; i++) {
    const [a, b] = seatsFor("business", `s${i}`, 2);
    assert.notEqual(a, b);
  }
});

test("stays are within a short walk of a sight", () => {
  for (const d of DESTINATIONS)
    for (const s of makeStays(d, 3)) assert.ok(s.walkMin <= 20, `${d.id} ${s.name}: ${s.nearest}까지 ${s.walkMin}분`);
});

test("plan share link round-trips days and custom places", async () => {
  const { encodeDays, decodeDays } = await import("../js/share.js");
  const { addDays } = await import("../js/geo.js");
  const d = dest("vietnam");
  const days = [
    { date: "2027-02-14", kind: "flight-out", items: [] },
    { date: "2027-02-15", kind: "arrive", items: [d.pois[0], d.pois[1]] },
    { date: "2027-02-16", kind: "stay", items: [d.pois[10], { name: "내 단골 | 카페", custom: true }] },
    { date: "2027-02-17", kind: "flight-back", items: [] },
  ];
  const enc = encodeDays(days, d.pois);
  assert.equal(enc.days, "o.a0,1.sa,x0.b");
  const back = decodeDays(enc, d.pois, addDays);
  assert.deepEqual(
    back.map((x) => [x.date, x.kind, x.items.map((p) => p.name)]),
    [
      ["2027-02-14", "flight-out", []],
      ["2027-02-15", "arrive", [d.pois[0].name, d.pois[1].name]],
      ["2027-02-16", "stay", [d.pois[10].name, "내 단골   카페"]],
      ["2027-02-17", "flight-back", []],
    ],
  );
});
