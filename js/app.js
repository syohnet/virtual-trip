import { DESTINATIONS, HOME, HOME_CHIPS, TAGS } from "./data.js";
import { addDays, daysBetween, earthUrl, mapsUrl, seeded, weekdayOf } from "./geo.js";
import { matchWish, recommend } from "./recommend.js";
import { CABINS, FARES, farePrice, fromPrice, legSummary, lowestOn, makeLegs, seatsFor, sortLegs } from "./flights.js";
import { makeStays, scoreWord } from "./stays.js";
import { makePlan } from "./plan.js";
import { PHOTOS } from "./photos.js";
import qrcode from "./vendor/qrcode.js";
import { BOARDING_NOTE, SITE_URL, encodeDays, saveImage, shareLink } from "./share.js";
import { kakaoReady, loadSdk, shareKakao } from "./kakao.js";
import { wearParts } from "./wear.js";
import { pageview, track } from "./analytics.js";

qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];

const KEY = "vt.v3"; // v3: 항공편 섞는 방식이 바뀌어 예전 선택은 맞지 않음
const CONTACT = "contact@gatdaom.com";
const WD = ["일", "월", "화", "수", "목", "금", "토"];

const app = document.getElementById("app");

const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const won = (n) => `${n.toLocaleString("ko-KR")}원`;
const md = (d) => {
  const [, m, dd] = d.split("-");
  return `${+m}/${+dd}`;
};
const mdw = (d) => `${md(d)}(${WD[weekdayOf(d)]})`;
// 받침이 없거나 ㄹ받침이면 "로", 그 밖의 받침이면 "으로"(리스본으로, 세비야로, 서울로).
const ro = (w) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  return c < 0 || c > 11171 ? "(으)로" : c % 28 === 0 || c % 28 === 8 ? "로" : "으로";
};
const hm = (min) => `${Math.floor(min / 60)}시간${min % 60 ? ` ${min % 60}분` : ""}`;
const todayLocal = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

try {
  localStorage.removeItem("vt.v2");
} catch {} // 예전 저장 형식
function fresh() {
  const out = addDays(todayLocal(), 60);
  return { input: { out, ret: addDays(out, 10), tags: ["history", "food"], warm: true, wishes: [] } };
}
let S = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.input) return s;
  } catch {}
  return fresh();
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
}

const dest = () => DESTINATIONS.find((d) => d.id === S.destId);
const dirDate = (dir) => (dir === "out" ? S.input.out : S.input.ret);
const legsFor = (dir) => makeLegs(dest(), dirDate(dir), dir);
const fsel = () => (S.fsel ||= { step: "out", sort: "best", open: null, out: null, back: null });
function chosenLeg(dir) {
  const sel = fsel()[dir];
  const opt = sel && legsFor(dir).find((o) => o.id === sel.id);
  return opt
    ? {
        ...sel,
        opt,
        price: farePrice(opt, sel.cabin, sel.fare),
        fareInfo: FARES[sel.cabin].find((f) => f.key === sel.fare),
      }
    : null;
}
// 가는 편·오는 편을 고른 결과를 한 덩어리로(캘린더·숙소 화면이 쓴다).
function flight() {
  const o = chosenLeg("out"),
    b = chosenLeg("back");
  if (!o || !b) return null;
  return { carrier: o.opt.carrier, out: o.opt.leg, back: b.opt.leg, price: o.price + b.price, o, b };
}
// 여행 인원(성인). 언제·어떤 여행 화면에서 고르고, 항공권 총액과 숙소 기본 인원에 쓴다.
const pax = () => S.input.adults || 1;
// 좌석 지정 요금: "가볍게" 운임은 좌석을 고르면 한 자리에 15,000원.
const SEAT_FEE = 15000;
const seatFee = (x, dir) => (x?.fare === "light" ? (fsel().seats?.[dir]?.length || 0) * SEAT_FEE : 0);
const flightTotal = () => {
  const f = flight();
  return f ? f.price * pax() + seatFee(f.o, "out") + seatFee(f.b, "back") : 0;
};
const nightsAbroad = (f) => daysBetween(legSummary(f.out).arrDate, S.input.ret);
const stays = () => {
  const c = stayContext();
  return makeStays(dest(), c.n, { rooms: c.rooms, near: dest().pois.find((p) => p.name === c.near) });
};
const stayById = (id) => stays().find((s) => s.id === id);
function stay() {
  const s = stayById(S.stayId);
  const room = s?.rooms.find((r) => r.key === S.roomKey) || s?.rooms[0];
  return s ? { ...s, room, total: room.total } : null;
}

function buildPlan(f) {
  const o = legSummary(f.out),
    b = legSummary(f.back);
  const p = makePlan(dest(), {
    outDate: S.input.out,
    retDate: S.input.ret,
    arriveDate: o.arrDate,
    arriveTime: o.arrTime,
    returnDepTime: b.depTime,
    wishes: S.input.wishes.filter((w) => matchWish(dest(), w)),
  });
  for (let d = addDays(S.input.ret, 1); d <= b.arrDate; d = addDays(d, 1))
    p.days.push({ date: d, kind: "home", items: [] });
  return p;
}

function code(seed, n = 6) {
  const r = seeded(seed),
    a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: n }, () => a[Math.floor(r() * a.length)]).join("");
}

// ---------- 사진 ----------

const HERO_IDS = DESTINATIONS.map((d) => d.id);
const heroId = HERO_IDS[Math.floor(Math.random() * HERO_IDS.length)];
const heroOfVisit = DESTINATIONS.find((d) => d.id === heroId);

// 사진이 있으면 figure, 없으면 색 면. inner는 사진 위에 얹을 글.
// 사진은 크기별 사본 세 가지(img/s 480px, img/m 960px, img/ 원본)를 srcset으로 주고 브라우저가 고르게 한다(scripts/make_thumbs.py).
// size: 화면에 나오는 대략의 가로 폭(CSS px). 없으면 화면 폭 전체.
const sized = (src, dir) => src.replace(/^img\//, `img/${dir}/`);
const photoVer = (t = "") => {
  let h = 0;
  for (const c of t) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h.toString(36).slice(0, 6);
};
function pic(
  key,
  alt,
  { cls = "", inner = "", credit = true, eager = false, small = false, size = small ? 240 : 0 } = {},
) {
  const p = PHOTOS[key];
  if (!p) return `<div class="pic none ${cls}" role="img" aria-label="${esc(alt)}">${inner}</div>`;
  const sizes = size ? `${size}px` : "(min-width: 700px) 720px, 100vw";
  const v = `?v=${photoVer(p.title)}`; // 같은 파일 이름에 사진만 바뀌어도 1주일 캐시를 피하게
  return `<figure class="pic ${cls}"><img src="${sized(p.src, "m")}${v}" srcset="${sized(p.src, "s")}${v} 480w, ${sized(p.src, "m")}${v} 960w, ${p.src}${v} 1400w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${inner}${credit ? `<figcaption>사진 ${esc(p.artist)} · ${esc(p.license)}</figcaption>` : ""}</figure>`;
}
const heroKey = (d) => `hero:${d.id}`;

// ---------- 화면 ----------

// 홈 소개 칸의 선 아이콘(위치 핀과 같은 굵기)
const ico = (d) =>
  `<svg class="how-i" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HOW = [
  [
    ico(
      '<path d="M12 2.5c.8 0 1.5.7 1.5 1.5v5.2l7.5 4.3v2l-7.5-2.3v4.6l2.2 1.7v1.5L12 20.2 8.3 21v-1.5l2.2-1.7v-4.6L3 15.5v-2l7.5-4.3V4c0-.8.7-1.5 1.5-1.5z"/>',
    ),
    "항공권",
    "날짜별 최저가 비교, 모바일 탑승권 발급",
  ],
  [
    ico('<path d="M3 19V6M3 15h18v4M21 15v-2.5a3 3 0 0 0-3-3h-7V15"/><circle cx="7" cy="11.5" r="1.8"/>'),
    "숙소",
    "명소 가까운 숙소, 확인서 발급",
  ],
  [
    ico('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    "일정",
    "날짜별 명소, 구글 어스로 미리 둘러보기",
  ],
  [ico('<path d="M4.5 5.5h15v10.5H10l-5.5 4z"/>'), "공유", "카톡으로 여행 일정 한 번에"],
];

function home() {
  const booked = S.booking?.stay && dest();
  const d = booked ? dest() : heroOfVisit;
  const inner = `<div class="hero-txt">
      <p class="kicker">${booked ? "다가오는 여행" : `오늘의 여행지 · ${esc(d.name)}, ${esc(d.country)} · 2월 낮 ${d.febHigh}°`}</p>
      <h1>${booked ? `${esc(d.name)}에서<br>만나요` : "안 가도<br>갔다옴"}</h1>
      <div class="actions">
        ${
          booked
            ? `<a class="btn" href="#calendar">내 여행 캘린더</a><button class="btn glass" data-act="reset">새 여행</button>`
            : `<a class="btn" href="#input">항공권 예약하기</a>`
        }
      </div></div>`;
  return `
  ${pic(heroKey(d), `${d.name} 풍경`, { cls: "hero", inner, eager: true })}
  <section class="dests">
    <div class="sortbar tagbar" role="group" aria-label="여행 타입">
      <button type="button" class="chip sm" data-hometag="" aria-pressed="true">전체</button>
      ${HOME_CHIPS.map((c) => `<button type="button" class="chip sm" data-hometag="${c.key}" aria-pressed="false">${c.label}</button>`).join("")}
    </div>
    <div class="strip">
      ${DESTINATIONS.map(
        (x) => `<button type="button" class="tile" data-start="${x.id}">
        ${pic(heroKey(x), `${x.name} 풍경`, { credit: false, small: true, inner: `<span class="tile-txt"><b>${esc(x.name)}</b><small>${esc(x.country)} · ${x.febHigh}°</small></span>` })}
      </button>`,
      ).join("")}
    </div>
  </section>
  <div class="card how"><h3>항공권 예약부터<br>여행 일정 공유까지 한 곳에서</h3>
    <ul>${HOW.map(([ico, k, t]) => `<li>${ico}<b>${k}</b><span>${t}</span></li>`).join("")}</ul></div>`;
}

function input() {
  const i = S.input;
  return `
  <h1>언제, 어떤 여행?</h1>
  <form id="f-input" novalidate>
    <div class="card">
      <div class="row">
        <div><label for="out">출국일</label><span class="dpick"><b id="out-l">${dlabel(i.out)}</b><input type="date" id="out" value="${esc(i.out)}" min="${todayLocal()}" required></span></div>
        <div><label for="ret">귀국편 출발일</label><span class="dpick"><b id="ret-l">${dlabel(i.ret)}</b><input type="date" id="ret" value="${esc(i.ret)}" min="${addDays(todayLocal(), 2)}" required></span></div>
      </div>
      <p class="small" id="span"></p>
    </div>
    <div class="card">
      <label id="pax-l">인원</label>
      <div class="steppers" role="group" aria-labelledby="pax-l">${stepper("in-adults", "성인", "", i.adults || 1, 6)}</div>
    </div>
    <div class="card">
      <label id="tags-l">여행 타입</label>
      <div class="chips" role="group" aria-labelledby="tags-l">
        ${Object.entries(TAGS)
          .map(
            ([k, v]) =>
              `<button type="button" class="chip" data-tag="${k}" aria-pressed="${i.tags.includes(k)}">${v}</button>`,
          )
          .join("")}
      </div>
      <label id="warm-l">날씨</label>
      <div class="chips" role="group" aria-labelledby="warm-l">
        <button type="button" class="chip" data-warm="1" aria-pressed="${i.warm}">따뜻한 곳</button>
      </div>
    </div>
    <p class="err" id="err" role="alert"></p>
    <div class="actions"><button class="btn" type="submit">여행지 추천받기</button></div>
  </form>`;
}

// 옷차림: 입을 옷 한 줄, 아침 기온·복장 규정은 아래 작은 줄.
function wearHtml(d, month) {
  const w = wearParts(d, month);
  return (
    w.main
      .split(", ")
      .map((x) => `<span class="nw">${esc(x)}</span>`)
      .join(", ") + (w.notes.length ? `<small class="wear-note">${esc(w.notes.join(" · "))}</small>` : "")
  );
}

function pick() {
  const i = S.input;
  const nights = daysBetween(i.out, i.ret);
  const month = +i.out.slice(5, 7);
  const list = recommend({ tags: i.tags, warm: i.warm, nights, wishes: i.wishes, month }).slice(0, 3);
  if (!S.destId || !list.some((r) => r.dest.id === S.destId)) S.destId = list[0].dest.id;
  const chosen = list.find((r) => r.dest.id === S.destId);
  const f = { out: makeLegs(chosen.dest, i.out, "out")[0].leg, back: makeLegs(chosen.dest, i.ret, "back")[0].leg };
  const plan = (() => {
    const keep = S.destId;
    S.destId = chosen.dest.id;
    const p = buildPlan(f);
    S.destId = keep;
    return p;
  })();
  return `
  <h1>추천 여행지</h1>
  <p class="lead">${mdw(i.out)} 출국, ${mdw(i.ret)} 귀국편.</p>
  ${list
    .map(
      (r) => `
    <button type="button" class="card pick photo-card" data-dest="${r.dest.id}" aria-pressed="${r.dest.id === S.destId}">
      ${pic(heroKey(r.dest), `${r.dest.name} 풍경`, { cls: "cover", inner: `<span class="cover-txt"><b>${esc(r.dest.name)}</b><small>${esc(r.dest.country)}</small></span><span class="temp-pill">${month}월 최고기온 ${r.dest.highs[month - 1]}°</span>` })}
      <div class="pc-body">
      <dl class="facts"><dt>주요 관광지</dt><dd>${r.dest.sights.map(esc).join(", ")}</dd><dt>옷차림</dt><dd>${wearHtml(r.dest, month)}</dd></dl>
      <div class="thumbs">${r.dest.sights
        .map((x) => r.dest.pois.find((p) => x.includes(p.name)))
        .filter((p) => p && PHOTOS[p.name])
        .map((p) => `<span>${pic(p.name, p.name, { credit: false, size: 90 })}<small>${esc(p.name)}</small></span>`)
        .join("")}</div>
      <div class="meta"><span>비행 약 ${hm(Math.round(r.hours * 60))} (직항 기준)</span></div>
      <div>${r.dest.tags.map((t) => `<span class="tag ${i.tags.includes(t) ? "hit" : ""}">${TAGS[t]}</span>`).join("")}</div>
      ${r.matched.length ? `<p class="small">선택한 여행지: ${r.matched.map((m) => esc(m.poi?.name || r.dest.name)).join(", ")}</p>` : ""}
      </div>
    </button>`,
    )
    .join("")}
  <div class="card">
    <h3>${esc(chosen.dest.name)} 날짜별 계획 미리보기</h3>
    <p class="small">항공편 선택 후 도착 시각에 맞춰 다시 짬</p>
    ${daysList(plan.days, false)}
  </div>
  <div class="actions"><a class="btn ghost" href="#input">조건 바꾸기</a><a class="btn" href="#flight">${esc(chosen.dest.name)}${ro(chosen.dest.name)} 항공권 보기</a></div>`;
}

function daysList(days, links) {
  return `<ul class="days">${days
    .map(
      (d) => `
    <li><div class="d">${md(d.date)}<small>${WD[weekdayOf(d.date)]}요일</small></div><div>${dayBody(d, links)}</div>${d.items[0] && PHOTOS[d.items[0].name] ? pic(d.items[0].name, d.items[0].name, { cls: "dthumb", credit: false, size: 60 }) : "<span></span>"}</li>`,
    )
    .join("")}</ul>`;
}

function dayBody(d, links) {
  if (d.kind === "flight-out") return `<span class="small">출국 비행</span>`;
  if (d.kind === "flight-back") return `<span class="small">귀국 비행${d.items.length ? "" : ""}</span>`;
  if (d.kind === "home") return `<span class="small">인천 도착</span>`;
  const head = d.kind === "arrive" ? `<div class="small">도착하는 날</div>` : "";
  if (!d.items.length)
    return d.kind === "arrive" ? `<span class="small">도착</span>` : `<span class="small">쉬어 가는 날</span>`;
  return (
    head +
    d.items
      .map((p) => (links ? `<a href="${earthUrl(p)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name)))
      .join(" · ")
  );
}

function legHtml(l) {
  const s = legSummary(l);
  const plus = daysBetween(s.depDate, s.arrDate);
  const via = l.segs.length > 1 ? `${esc(l.segs[0].toCity)} 경유` : "직항";
  return `<div class="leg">
    <div><div class="t">${s.depTime}</div><div class="c">${esc(l.segs[0].from)} ${esc(l.segs[0].fromCity)} · ${md(s.depDate)}</div></div>
    <div class="mid">${hm(s.minutes)}<i></i>${via}</div>
    <div class="r"><div class="t">${s.arrTime}${plus ? `<sup>+${plus}</sup>` : ""}</div><div class="c">${esc(l.segs.at(-1).to)} ${esc(l.segs.at(-1).toCity)} · ${md(s.arrDate)}</div></div>
  </div>`;
}

// ---------- 항공권: 가는 편 → 오는 편 → 확인 ----------
// 항공사 공식 사이트에서 흔한 흐름(날짜별 최저가 띠, 객실 등급별 운임, 하단 합계)을 따르되
// 이름·색·문구는 이 앱 것만 쓴다.

const hue = (code) => [...code].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) % 360;
const tail = (c) => `<i class="tail" style="--h:${hue(c.code)}" aria-hidden="true">${esc(c.code)}</i>`;
const DIRS = { out: "가는 편", back: "오는 편" };
const SORTS = [
  ["best", "추천순"],
  ["price", "낮은 가격순"],
  ["time", "짧은 시간순"],
  ["dep", "이른 출발순"],
];

function flightPage() {
  if (!dest()) return redirect("pick");
  if (S.booking?.flight && flight()) return ticket();
  const F = fsel();
  const a = dest().airport;
  const tabs = ["out", "back", "review"]
    .map((k, n) => {
      const done = k !== "review" && F[k];
      const label = k === "review" ? "확인" : `${DIRS[k]} <small>${mdw(dirDate(k))}</small>`;
      const can = k === "out" || (k === "back" && F.out) || (k === "review" && F.out && F.back);
      return `<button type="button" class="ftab ${F.step === k ? "on" : ""} ${done ? "done" : ""}" data-fstep="${k}" ${can ? "" : "disabled"}>${n + 1} ${label}</button>`;
    })
    .join("");
  const head = `
  ${pic(heroKey(dest()), `${dest().name} 풍경`, { cls: "banner slim", eager: true, inner: `<div class="banner-txt"><small>성인 ${pax()}명 · 가상 항공편</small><h1>인천 ICN → ${esc(a.city)} ${esc(a.code)}</h1></div>` })}
  <nav class="ftabs" aria-label="항공권 단계">${tabs}</nav>`;
  return (
    head +
    (F.step === "review" && F.out && F.back
      ? flightReview()
      : flightList(F.step === "back" && F.out ? "back" : "out")) +
    fbar()
  );
}

function dateStrip(dir) {
  const cur = dirDate(dir);
  const cells = [];
  for (let k = -3; k <= 3; k++) {
    const d = addDays(cur, k);
    const ok =
      dir === "out" ? d >= todayLocal() : daysBetween(S.input.out, d) >= 2 && daysBetween(S.input.out, d) <= 30; // 가는 편을 옮기면 오는 편도 같이 옮겨진다
    cells.push(`<button type="button" class="dcell ${d === cur ? "on" : ""}" data-fdate="${d}" data-fdir="${dir}" ${ok ? "" : "disabled"} aria-pressed="${d === cur}">
      <small>${WD[weekdayOf(d)]}</small><b>${md(d)}</b><span>${ok ? `${Math.round(lowestOn(dest(), d, dir) / 1000).toLocaleString("ko-KR")}천 원~` : "—"}</span></button>`);
  }
  return `<div class="dstrip" role="group" aria-label="${DIRS[dir]} 날짜 바꾸기">${cells.join("")}</div>`;
}

// 날짜 띠 밖의 날짜도 고르게: 달력 아이콘 + "날짜 변경" 위에 투명한 날짜 입력(.dpick)
const CAL = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`;
function datePick(dir) {
  const min = dir === "out" ? todayLocal() : addDays(S.input.out, 2),
    max = dir === "out" ? "" : addDays(S.input.out, 30);
  return `<span class="dpick fpick">${CAL}<b>날짜 변경</b><input type="date" data-fpick="${dir}" value="${dirDate(dir)}" min="${min}" ${max ? `max="${max}"` : ""} aria-label="${DIRS[dir]} 날짜 변경"></span>`;
}

// 항공편 날짜 바꾸기. 가는 편을 옮기면 오는 편도 같은 일정 길이(박 수)만큼 뒤로 옮긴다.
function setFlightDate(dir, date) {
  const F = fsel();
  if (dir === "out") {
    const len = daysBetween(S.input.out, S.input.ret);
    S.input.ret = addDays(date, len >= 2 && len <= 30 ? len : 10);
    S.input.out = date;
    F.back = null;
  } else S.input.ret = date;
  F[dir] = null;
  F.open = null;
  render();
}

function flightList(dir) {
  const F = fsel();
  const list = sortLegs(legsFor(dir), F.sort);
  return `
  <div class="sec-row"><h2 class="sec">${DIRS[dir]} 고르기</h2>${datePick(dir)}</div>
  ${dateStrip(dir)}
  <div class="sortbar" role="group" aria-label="정렬">${SORTS.map(([k, l]) => `<button type="button" class="chip sm" data-fsort="${k}" aria-pressed="${F.sort === k}">${l}</button>`).join("")}</div>
  <p class="small">${list.length}개 항공편 · 1인 편도 요금, 세금 포함 가정</p>
  ${list.map((o) => fcard(o, dir)).join("")}`;
}

function fcard(o, dir) {
  const F = fsel(),
    sel = F[dir],
    open = F.open?.id === o.id ? F.open.cabin : null;
  const picked = sel?.id === o.id;
  const segs = o.leg.segs;
  const detail = segs
    .map((g, i) => {
      const d = legSummary({ segs: [g], dep: g.dep, arr: g.arr });
      const lay =
        i > 0
          ? `<li class="lay">${esc(g.fromCity)}에서 환승 ${hm(Math.round((g.dep - segs[i - 1].arr) / 60000))}</li>`
          : "";
      return `${lay}<li><b>${esc(g.flight)}</b> ${d.depTime} ${esc(g.from)} → ${d.arrTime} ${esc(g.to)} <span class="small">${hm(g.minutes)}</span></li>`;
    })
    .join("");
  return `
  <article class="fcard ${picked ? "picked" : ""}">
    <div class="fc-top"><span class="carrier">${tail(o.carrier)}${esc(o.carrier.name)}</span><span class="small">${segs.map((g) => esc(g.flight)).join(" · ")}</span></div>
    ${legHtml(o.leg)}
    <details class="fdetail"><summary>여정 자세히</summary><ul>${detail}</ul></details>
    <div class="cabins">
      ${Object.keys(CABINS)
        .map(
          (
            c,
          ) => `<button type="button" class="cabin ${open === c ? "on" : ""} ${picked && sel.cabin === c ? "picked" : ""}" data-fopen="${o.id}" data-fcabin="${c}" aria-expanded="${open === c}">
        <span>${CABINS[c]}</span><b>${won(fromPrice(o, c))}</b><small>부터</small></button>`,
        )
        .join("")}
    </div>
    ${open ? fareCards(o, dir, open) : ""}
  </article>`;
}

function fareCards(o, dir, cabin) {
  const sel = fsel()[dir];
  const row = (ok, t) => `<li class="${ok ? "y" : "n"}">${esc(t)}</li>`;
  return `<div class="fares">${FARES[cabin]
    .map((f) => {
      const on = sel?.id === o.id && sel.cabin === cabin && sel.fare === f.key;
      return `<div class="fare ${on ? "on" : ""}">
      <div class="fare-h"><b>${esc(f.name)}</b><span>${won(farePrice(o, cabin, f.key))}</span></div>
      <ul>${row(!/만$/.test(f.bag), f.bag)}${row(!/유료/.test(f.seat), f.seat)}${row(!/불가/.test(f.change), f.change)}${row(!/불가/.test(f.refund), f.refund)}${row(true, f.miles)}${f.lounge ? row(true, "공항 라운지") : ""}</ul>
      <button type="button" class="btn small ${on ? "" : "ghost"}" data-fpick="${o.id}" data-fdir="${dir}" data-fcabin="${cabin}" data-ffare="${f.key}">${on ? "선택됨" : "이 운임 선택"}</button>
    </div>`;
    })
    .join("")}</div>`;
}

function fbar() {
  const F = fsel(),
    o = chosenLeg("out"),
    b = chosenLeg("back");
  const total = ((o?.price || 0) + (b?.price || 0)) * pax();
  const next =
    F.step === "out"
      ? o
        ? b
          ? ["review", "선택 확인"]
          : ["back", "오는 편 고르기"]
        : null // 오는 편이 이미 있으면 여정 확인으로 바로
      : F.step === "back"
        ? b
          ? ["review", "선택 확인"]
          : null
        : null;
  if (F.step === "review") return "";
  return `<div class="bar" role="region" aria-label="선택한 항공권">
    <div><small>${o ? `가는 편 ${won(o.price)}` : "가는 편 미선택"}${b ? ` · 오는 편 ${won(b.price)}` : ""}${pax() > 1 ? ` · 성인 ${pax()}명` : ""}</small><b>${won(total)}</b></div>
    <button type="button" class="btn" data-fstep="${next ? next[0] : ""}" ${next ? "" : "disabled"}>${next ? next[1] : "운임을 골라 주세요"}</button>
  </div>`;
}

// 좌석 선택: 실제 항공사 좌석 배치도처럼 이코노미 3-4-3, 비즈니스 1-2-1. 이미 찬 자리는 같은 편이면 늘 같다.
// 고른 좌석은 첫 구간에 쓰고, 경유편의 다음 구간은 자동 배정.
const SEATMAP = {
  economy: { rows: [31, 46], groups: ["ABC", "DEFG", "HJK"] },
  business: { rows: [1, 8], groups: ["A", "DG", "K"] },
};
function seatPicker(x, dir) {
  const m = SEATMAP[x.cabin],
    mine = fsel().seats?.[dir] || [],
    n = pax();
  const taken = (seat) => seeded(`${x.opt.id}|${seat}`)() < 0.45;
  const rows = [];
  for (let r = m.rows[0]; r <= m.rows[1]; r++) {
    if (r === 13) continue;
    rows.push(
      `<div class="srow"><span class="rn">${r}</span>${m.groups
        .map(
          (g) =>
            `<span class="sg">${[...g]
              .map((L) => {
                const id = `${r}${L}`,
                  on = mine.includes(id),
                  full = taken(id) && !on;
                return `<button type="button" class="seat ${on ? "on" : ""}" data-seat="${id}" data-sdir="${dir}" ${full ? "disabled" : ""} aria-pressed="${on}" aria-label="${id}${full ? " 선택 불가" : ""}">${on ? L : ""}</button>`;
              })
              .join("")}</span>`,
        )
        .join("")}</div>`,
    );
  }
  const head = `<div class="srow shead"><span class="rn"></span>${m.groups.map((g) => `<span class="sg">${[...g].map((L) => `<span>${L}</span>`).join("")}</span>`).join("")}</div>`;
  const fee = x.fare === "light" ? ` · 한 자리 ${won(SEAT_FEE)}` : " · 무료";
  return `<details class="seatpick" ${fsel().seatOpen === dir ? "open" : ""} data-sopen-dir="${dir}">
    <summary><span>좌석 선택</span><b>${mine.length ? mine.join(", ") : `미선택 (자동 배정)`}</b></summary>
    <p class="small">${n}자리 선택${fee}</p>
    <div class="smap ${x.cabin}">${head}${rows.join("")}</div>
    <p class="small slegend"><i class="seat"></i>선택 가능 <i class="seat off"></i>선택 불가 <i class="seat on"></i>내 좌석</p>
  </details>`;
}

function flightReview() {
  const f = flight();
  const n = pax(),
    per = f.price;
  const fare = Math.round((per * 0.78) / 100) * 100 * n,
    fuel = Math.round((per * 0.12) / 100) * 100 * n,
    fees = seatFee(f.o, "out") + seatFee(f.b, "back");
  const legCard = (x, dir) => `
    <div class="card">
      <div class="fc-top"><span class="carrier">${tail(x.opt.carrier)}${esc(x.opt.carrier.name)}</span><button type="button" class="linkbtn" data-fstep="${dir}">바꾸기</button></div>
      <p class="small">${DIRS[dir]} · ${mdw(dirDate(dir))} · ${CABINS[x.cabin]} ${esc(x.fareInfo.name)}</p>
      ${legHtml(x.opt.leg)}
      <p class="small">${esc(x.fareInfo.bag)} · ${esc(x.fareInfo.change)} · ${esc(x.fareInfo.refund)}</p>
      ${seatPicker(x, dir)}
    </div>`;
  return `
  <h2 class="sec">여정 확인</h2>
  ${legCard(f.o, "out")}${legCard(f.b, "back")}
  <div class="card">
    <h3>요금</h3>
    <dl class="price-list"><dt>항공 운임</dt><dd>${won(fare)}</dd><dt>유류할증료</dt><dd>${won(fuel)}</dd><dt>세금·공항 이용료</dt><dd>${won(per * n - fare - fuel)}</dd>${fees ? `<dt>좌석 지정</dt><dd>${won(fees)}</dd>` : ""}<dt class="sum">총액(성인 ${n}명)</dt><dd class="sum">${won(flightTotal())}</dd></dl>
  </div>
  <div class="actions"><a class="btn" href="#pay">결제하러 가기</a></div>`;
}

// 결제 화면(가상): 결제 수단은 고르기만 하고 카드 번호 같은 입력란은 두지 않는다. 실제 결제 없음.
const PAY_METHODS = [
  ["card", "신용·체크카드"],
  ["bank", "계좌이체"],
  ["phone", "휴대폰 결제"],
];
// 결제 수단·동의·결제 버튼은 항공권과 숙소가 같이 쓴다.
function payParts(total, act) {
  const m = S.payMethod || "card";
  return `
  <div class="card">
    <h3>결제 수단</h3>
    <div class="paym" role="radiogroup" aria-label="결제 수단">${PAY_METHODS.map(([k, l]) => `<button type="button" role="radio" class="paym-o" data-paym="${k}" aria-checked="${m === k}"><i></i>${l}</button>`).join("")}</div>
    <p class="small">가상 결제 · 카드 번호·계좌 정보를 받지 않음</p>
  </div>
  <div class="card">
    <label class="agree"><input type="checkbox" id="pay-ok"> ${act === "pay-stay" ? "취소 규정과 예약 조건 확인(가상)" : "운임 규정과 예약 조건 확인(가상)"}</label>
  </div>
  <p class="err" id="pay-err" role="alert"></p>
  <div class="actions"><button class="btn" data-act="${act}">${won(total)} 결제하기</button></div>`;
}

function stayPayPage() {
  if (!S.booking?.flight || !flight()) return redirect("flight");
  if (S.booking.stay) return redirect("stay");
  const s = stay(),
    ctx = stayContext();
  if (!s) return redirect("stay");
  return `
  <h1>결제</h1>
  <div class="card">
    <h3>${esc(s.name)} ${stars(s.stars)}</h3>
    <ul class="paysum"><li><b>${esc(s.room.name)}</b><span>${mdw(ctx.inDate)} — ${mdw(ctx.outDate)} · ${ctx.n}박 · ${guests(ctx)}</span><span>${s.cancel ? `${md(addDays(ctx.inDate, -3))}까지 무료 취소` : "환불 불가 요금"}</span></li></ul>
    <dl class="price-list"><dt class="sum">총액</dt><dd class="sum">${won(s.total)}</dd></dl>
  </div>
  ${payParts(s.total, "pay-stay")}`;
}

function payPage() {
  if (S.booking?.flight) return redirect("flight");
  const f = flight();
  if (!f) return redirect("flight");
  const F = fsel(),
    a = dest().airport;
  const line = (x, dir) =>
    `<li><b>${DIRS[dir]}</b><span>${mdw(dirDate(dir))} · ${esc(x.opt.carrier.name)} ${x.opt.leg.segs.map((g) => esc(g.flight)).join(" / ")}</span><span>${CABINS[x.cabin]} ${esc(x.fareInfo.name)}${F.seats?.[dir]?.length ? ` · 좌석 ${F.seats[dir].join(", ")}` : ""}</span></li>`;
  return `
  <h1>결제</h1>
  <div class="card">
    <h3>인천 ICN → ${esc(a.city)} ${esc(a.code)}</h3>
    <ul class="paysum">${line(f.o, "out")}${line(f.b, "back")}</ul>
    <dl class="price-list"><dt class="sum">총액(성인 ${pax()}명)</dt><dd class="sum">${won(flightTotal())}</dd></dl>
  </div>
  ${payParts(flightTotal(), "pay-flight")}`;
}

// 탑승권 QR: 실제 탑승권 형식이 아니라 안내 문구만 담는다.
// QR을 찍으면 이 사이트가 열린다. 실제 탑승권 형식(BCBP)은 넣지 않는다.
function boardingQr() {
  const q = qrcode(0, "M");
  q.addData(SITE_URL);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: "여행갔다옴 사이트로 가는 QR 코드" });
}

function ticket() {
  const f = flight();
  return `
  <span class="done-mark">예매 완료</span>
  <h1>모바일 탑승권</h1>
  ${[
    ["가는 편", f.o, "out"],
    ["오는 편", f.b, "back"],
  ]
    .map(
      ([t, x, dir]) => `
    <div class="ticket">
      ${t === "가는 편" ? pic(heroKey(dest()), `${dest().name} 풍경`, { cls: "ticket-pic", credit: false, inner: `<span class="to">${esc(dest().airport.city)}<small>${esc(dest().airport.code)}</small></span>` }) : ""}
      <div class="head"><span>${t} · ${esc(x.opt.carrier.name)}</span><span>${x.opt.leg.segs.map((s) => esc(s.flight)).join(" / ")}</span></div>
      <div class="body">${legHtml(x.opt.leg)}</div>
      <div class="stub"><div><div class="small">예약 번호</div><div class="code">${S.booking.flight}</div></div><div><div class="small">좌석</div><div class="code">${seatText(x, dir)}</div></div><div><div class="small">등급</div><div class="code">${CABINS[x.cabin].replace("석", "")}</div></div></div>
      <div class="qr">${boardingQr()}<small>${BOARDING_NOTE}</small></div>
    </div>`,
    )
    .join("")}
  <p class="small">가상 탑승권 · 실제 탑승 불가 · 성인 ${pax()}명 · 총액 ${won(flightTotal())}</p>
  <div class="actions">${kakaoBtn("flight")}<button class="btn ghost" data-share="flight">링크 공유</button><button class="btn ghost" data-save="flight">탑승권 이미지 저장</button></div>
  <p class="small center" id="shared" role="status"></p>
  <div class="actions"><a class="btn" href="#stay">숙소 예매하러 가기</a></div>`;
}

// ---------- 숙소: 목록 → 상세(객실 선택) → 예약 확인 ----------
// 숙소 예약 사이트에서 흔한 구성(검색 요약, 필터, 평점·무료 취소·총액이 보이는 카드)을 따르되
// 이름·색·문구는 이 앱 것만 쓴다.

const STAY_SORTS = [
  ["best", "추천순"],
  ["price", "낮은 가격순"],
  ["score", "평점 높은순"],
  ["center", "명소 가까운순"],
];
const STAY_FILTERS = [
  ["cancel", "무료 취소"],
  ["breakfast", "조식 포함"],
  ["score9", "평점 9 이상"],
];
const sf = () => (S.sf ||= { sort: "best", cancel: false, breakfast: false, score9: false });
const stars = (n) => (n ? `<span class="stars" aria-label="${n}성급">${"★".repeat(n)}</span>` : "");
const PIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
const scoreBadge = (s) =>
  `<div class="score"><b>${s.score.toFixed(1)}</b><span>${scoreWord(s.score)}<small>후기 ${s.reviews.toLocaleString("ko-KR")}개</small></span></div>`;

// 숙소 검색 조건. 기본은 도착일~귀국편 출발일, 성인 1명, 객실 1개. 바꾼 값은 S.stayQ에.
function stayContext() {
  const o = legSummary(flight().out);
  const first = o.arrDate,
    last = S.input.ret;
  const q = S.stayQ || {};
  let inDate = q.inDate >= first && q.inDate < last ? q.inDate : first;
  let outDate = q.outDate > inDate && q.outDate <= last ? q.outDate : last;
  const custom = inDate !== first || outDate !== last;
  const n = custom ? daysBetween(inDate, outDate) : Math.max(1, nightsAbroad(flight()));
  const near = dest().pois.some((p) => p.name === q.near) ? q.near : "";
  const adults = q.adults || pax();
  return { n, inDate, outDate, first, last, adults, rooms: q.rooms || Math.ceil(adults / 2), near };
}
const guests = (c) => `성인 ${c.adults}명 · 객실 ${c.rooms}개`;

// 인원·객실은 예약 사이트처럼 − 숫자 + 버튼(stepper). 값은 숨은 input에 둔다.
function stepper(id, label, sub, v, max) {
  return `<div class="stepper"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ""}</span>
      <button type="button" class="st-btn" data-step="${id}" data-d="-1" aria-label="${label} 빼기" ${v <= 1 ? "disabled" : ""}>−</button>
      <output id="${id}-v" aria-live="polite">${v}</output><input type="hidden" id="${id}" value="${v}" data-max="${max}">
      <button type="button" class="st-btn" data-step="${id}" data-d="1" aria-label="${label} 더하기" ${v >= max ? "disabled" : ""}>+</button></div>`;
}

function staySearch(c) {
  const step = stepper;
  return `<details class="ssum" ${ssumOpen ? "open" : ""}>
    <summary>
      <span class="walk">${PIN}${esc(c.near ? `${c.near} 근처` : dest().airport.city)}</span>
      <span>${mdw(c.inDate)} — ${mdw(c.outDate)} · ${c.n}박</span>
      <span>${guests(c)}</span>
      <span class="ssum-edit">변경</span>
    </summary>
    <div class="ssum-form">
      <div class="loc"><span class="lbl">위치</span>
        <button type="button" class="loc-btn" data-act="loc-toggle" aria-expanded="false">${PIN}<span id="sq-near-l">${esc(c.near ? `${c.near} 근처` : `${dest().airport.city} 전체`)}</span><i aria-hidden="true"></i></button>
        <input type="hidden" id="sq-near" value="${esc(c.near)}">
        <div class="loc-list" hidden>${[["", `${dest().airport.city} 전체`], ...dest().pois.map((p) => [p.name, `${p.name} 근처`])].map(([v, l]) => `<button type="button" data-loc="${esc(v)}" aria-pressed="${v === c.near}">${PIN}${esc(l)}</button>`).join("")}</div>
      </div>
      <div class="row">
        <label>체크인<span class="dpick"><b id="sq-in-l">${mdw(c.inDate)}</b><input type="date" id="sq-in" value="${c.inDate}" min="${c.first}" max="${addDays(c.last, -1)}"></span></label>
        <label>체크아웃<span class="dpick"><b id="sq-out-l">${mdw(c.outDate)}</b><input type="date" id="sq-out" value="${c.outDate}" min="${addDays(c.first, 1)}" max="${c.last}"></span></label>
      </div>
      <div class="steppers">
        ${step("sq-adults", "성인", "만 18세 이상", c.adults, 6)}
        ${step("sq-rooms", "객실", "", c.rooms, 3)}
      </div>
      <p class="small">여행 기간(${md(c.first)}~${md(c.last)}) 안에서 선택</p>
      <p class="err" id="sq-err" role="alert"></p>
      <button type="button" class="btn" data-act="stay-done">완료</button>
    </div>
  </details>`;
}

function stayPage() {
  if (!S.booking?.flight || !flight()) return redirect("flight");
  const ctx = stayContext();
  if (S.booking?.stay && stay()) return confirmStay(ctx);
  const f = sf();
  let list = stays().filter(
    (s) => (!f.cancel || s.cancel) && (!f.breakfast || s.breakfast) && (!f.score9 || s.score >= 9),
  );
  const key = {
    price: (s) => s.total,
    score: (s) => -s.score,
    center: (s) => s.nearKm,
    best: (s) => -s.score * 10 + s.total / 200000,
  }[f.sort];
  list = [...list].sort((a, b) => key(a) - key(b));
  return `
  <h1>숙소 예매</h1>
  ${staySearch(ctx)}
  <div class="sortbar">
    <label class="sel"><span class="sr">정렬</span><select id="ssort">${STAY_SORTS.map(([k, l]) => `<option value="${k}" ${f.sort === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    ${STAY_FILTERS.map(([k, l]) => `<button type="button" class="chip sm" data-sfilter="${k}" aria-pressed="${f[k]}">${l}</button>`).join("")}
  </div>
  <p class="small">${esc(dest().airport.city)} 가상 숙소 ${list.length}곳 · 사진은 근처 명소</p>
  ${list.map((s) => scard(s, ctx.n)).join("") || `<p class="card">조건에 맞는 숙소 없음. 필터를 줄여 보세요</p>`}`;
}

function scard(s, n) {
  const r = s.rooms[0];
  return `
  <article class="scard">
    ${pic(s.photo, `${s.photo} (근처 명소)`, { cls: "sc-pic", credit: false, inner: `<span class="near-tag">근처 명소</span>` })}
    <div class="sc-body">
      <h3><button type="button" class="linkbtn title" data-sopen="${s.id}">${esc(s.name)}</button> ${stars(s.stars)}</h3>
      <div class="small">${esc(s.kind)}</div>
      <div class="small walk">${PIN}${esc(s.nearest)} ${s.nearKm}km · 도보 ${s.walkMin}분</div>
      ${scoreBadge(s)}
      <div class="room-line">${esc(r.name)} · ${esc(r.beds)}</div>
      ${s.cancel ? `<div class="ok">무료 취소</div>` : ""}${s.breakfast ? `<div class="ok">조식 포함</div>` : ""}
      <div class="sc-price"><small>${n}박, 성인 ${stayContext().adults}명${stayContext().rooms > 1 ? `, 객실 ${stayContext().rooms}개` : ""}</small><b>${won(r.total)}</b><small>세금 및 봉사료 포함</small>
        <button type="button" class="btn small" data-sopen="${s.id}">객실 보기</button></div>
    </div>
  </article>`;
}

function roomPage() {
  if (!S.booking?.flight || !flight()) return redirect("flight");
  const s = stayById(S.stayOpen);
  if (!s) return redirect("stay");
  const ctx = stayContext();
  const freeUntil = addDays(ctx.inDate, -3);
  const gallery = [
    s.photo,
    ...dest()
      .pois.map((p) => p.name)
      .filter((x) => x !== s.photo && PHOTOS[x]),
  ].slice(0, 4);
  const sel = S.stayOpen === S.stayId ? S.roomKey : null;
  return `
  <div class="gallery">${gallery.map((k, i) => pic(k, `${k} (숙소 근처)`, { cls: i ? "g-s" : "g-l", credit: !i, small: Boolean(i) })).join("")}</div>
  <p class="small">사진은 숙소 근처 명소 · 가상 숙소</p>
  <h1>${esc(s.name)} ${stars(s.stars)}</h1>
  <p class="small lines">${esc(s.kind)} · ${esc(dest().airport.city)}<br><span class="walk">${PIN}${esc(s.nearest)} ${s.nearKm}km · 도보 ${s.walkMin}분</span><br><a href="${earthUrl(s)}" target="_blank" rel="noopener">구글 어스로 위치 보기</a></p>
  ${scoreBadge(s)}
  <div class="facil">${s.facilities.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
  ${staySearch(ctx)}
  <h2 class="sec">객실 선택</h2>
  ${s.rooms
    .map(
      (r) => `
    <div class="room ${sel === r.key ? "on" : ""}">
      <div class="room-h"><b>${esc(r.name)}</b><span class="small">${esc(r.beds)}${r.size ? ` · ${r.size}㎡` : ""} · 최대 ${r.guests}명</span></div>
      <ul>${s.cancel ? `<li class="y">${md(freeUntil)}까지 무료 취소</li>` : `<li class="n">환불 불가</li>`}${s.breakfast ? `<li class="y">조식 포함</li>` : `<li class="n">조식 불포함</li>`}</ul>
      <div class="room-p"><div><small>${ctx.n}박</small><b>${won(r.total)}</b><small>${ctx.rooms > 1 ? `객실 ${ctx.rooms}개 · ` : ""}1박 ${won(r.nightly * ctx.rooms)}</small></div>
      <button type="button" class="btn small ${sel === r.key ? "" : "ghost"}" data-sroom="${r.key}">${sel === r.key ? "선택됨" : "선택"}</button></div>
    </div>`,
    )
    .join("")}
  ${sel ? `<div class="bar"><div><small>${esc(s.rooms.find((r) => r.key === sel).name)} · ${ctx.n}박</small><b>${won(s.rooms.find((r) => r.key === sel).total)}</b></div><a class="btn" href="#reserve">예약하기</a></div>` : ""}`;
}

function reservePage() {
  if (!S.booking?.flight || !flight()) return redirect("flight");
  const s = stay();
  if (!s || S.stayOpen !== S.stayId) return redirect("stay");
  const ctx = stayContext();
  const tax = Math.round(s.total / 11 / 100) * 100;
  return `
  <h1>예약 정보 확인</h1>
  <div class="card">
    <h3>${esc(s.name)} ${stars(s.stars)}</h3>
    <p class="small">${esc(s.room.name)} · ${esc(s.room.beds)}</p>
    <dl class="stay-dates">
      <div><dt>체크인</dt><dd><b>${mdw(ctx.inDate)}</b><small>15:00부터</small></dd></div>
      <div><dt>체크아웃</dt><dd><b>${mdw(ctx.outDate)}</b><small>11:00까지</small></dd></div>
      <div class="wide"><dt>숙박</dt><dd><b>${ctx.n}박</b><small>${guests(ctx)}</small></dd></div>
    </dl>
  </div>
  <div class="card">
    <h3>요금</h3>
    <dl class="price-list"><dt>객실 요금</dt><dd>${won(s.total - tax)}</dd><dt>세금 및 봉사료</dt><dd>${won(tax)}</dd><dt class="sum">총액</dt><dd class="sum">${won(s.total)}</dd></dl>
    <p class="small">${s.cancel ? `${md(addDays(ctx.inDate, -3))}까지 무료 취소` : "환불 불가 요금"} · 결제는 다음 단계(가상)</p>
  </div>
  <div class="actions"><a class="btn" href="#staypay">결제하러 가기</a></div>`;
}

function confirmStay(ctx) {
  const s = stay();
  return `
  <span class="done-mark">예약 확정</span>
  <h1>숙소 예약 확인서</h1>
  <div class="ticket stay">
    ${pic(s.photo, s.photo, { cls: "ticket-pic", credit: false, inner: `<span class="near">근처 명소 · ${esc(s.photo)}</span>` })}
    <div class="head"><span>${esc(s.name)}</span><span>${ctx.n}박</span></div>
    <div class="body">
      <p><strong>체크인</strong> ${mdw(ctx.inDate)} 15:00 이후<br><strong>체크아웃</strong> ${mdw(ctx.outDate)} 11:00까지</p>
      <p class="small lines">${esc(s.room.name)} · ${esc(s.kind)} · 평점 ${s.score.toFixed(1)}<br><span class="walk">${PIN}${esc(s.nearest)} ${s.nearKm}km · 도보 ${s.walkMin}분</span></p>
      <p><a href="${earthUrl(s)}" target="_blank" rel="noopener">숙소 주변을 구글 어스로 보기</a></p>
    </div>
    <div class="stub"><div><div class="small">예약 번호</div><div class="code">${S.booking.stay}</div></div><div><div class="small">총액</div><div class="code">${won(s.total)}</div></div></div>
  </div>
  <div class="actions">${kakaoBtn("stay")}<button class="btn ghost" data-share="stay">링크 공유</button><button class="btn ghost" data-save="stay">확인서 이미지 저장</button></div>
  <p class="small center" id="shared" role="status"></p>
  <div class="actions col"><a class="btn" href="#calendar">여행 캘린더 열기</a>${kakaoReady() ? `<button class="btn kakao" data-kakao="plan">여행 일정 카카오톡으로 보내기</button>` : `<button class="btn ghost" data-share="plan">여행 일정 공유하기</button>`}</div>`;
}

// 공유·이미지 저장에 쓰는 정보. 항공권은 가는 편.
function seatText(x, dir = "out") {
  const mine = fsel().seats?.[dir] || [];
  const auto = seatsFor(x.cabin, `${S.booking.flight}|${x.opt.id}`, x.opt.leg.segs.length);
  return mine.length ? [mine.join(", "), ...auto.slice(1)].join(" · ") : auto.join(" · ");
}
function shareInfo(kind) {
  const d = dest();
  if (kind === "flight") {
    const x = flight().o,
      s = legSummary(x.opt.leg);
    return {
      kind,
      d: d.id,
      city: d.airport.city,
      to: d.airport.code,
      from: HOME.code,
      fromCity: HOME.city,
      carrier: x.opt.carrier.name,
      flights: x.opt.leg.segs.map((g) => g.flight).join(" / "),
      date: s.depDate,
      dep: s.depTime,
      arrDate: s.arrDate,
      arr: s.arrTime,
      seat: seatText(x),
      cabin: CABINS[x.cabin].replace("석", ""),
      code: S.booking.flight,
      ...backInfo(),
    };
  }
  if (kind === "plan") {
    const fl = shareInfo("flight"),
      st = shareInfo("stay");
    return {
      ...fl,
      kind,
      area: d.name,
      stayName: st.name,
      room: st.room,
      inDate: st.inDate,
      outDate: st.outDate,
      n: st.n,
      stayCode: st.code,
      places: S.plan.days.reduce((s, x) => s + x.items.length, 0),
      dayCount: daysBetween(S.input.out, S.input.ret) + 1,
      ...encodeDays(S.plan.days, d.pois),
    };
  }
  const st = stay(),
    ctx = stayContext();
  return {
    kind,
    d: d.id,
    area: d.name,
    name: st.name,
    room: st.room.name,
    inDate: ctx.inDate,
    outDate: ctx.outDate,
    n: ctx.n,
    rooms: ctx.rooms,
    code: S.booking.stay,
  };
}
// 오는 편(항공권 공유와 여행 일정 공유가 같이 씀).
function backInfo() {
  const y = flight().b,
    b = legSummary(y.opt.leg);
  return {
    backCarrier: y.opt.carrier.name,
    backFlights: y.opt.leg.segs.map((g) => g.flight).join(" / "),
    backDate: b.depDate,
    backDep: b.depTime,
    backArrDate: b.arrDate,
    backArr: b.arrTime,
    backSeat: seatText(y, "back"),
  };
}
const kakaoBtn = (kind) =>
  kakaoReady() ? `<button class="btn kakao" data-kakao="${kind}">카카오톡으로 보내기</button>` : "";
const say = (t) => {
  const el = document.getElementById("shared");
  if (el) el.textContent = t;
};

function calendarPage() {
  if (!S.booking?.stay) return redirect(S.booking?.flight ? "stay" : "flight");
  const days = S.plan.days;
  const first = days[0].date,
    last = days.at(-1).date;
  if (!S.sel || S.sel < first || S.sel > last) S.sel = days.find((d) => d.items.length)?.date || first;
  const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
  const months = [];
  for (let m = first.slice(0, 7); m <= last.slice(0, 7); m = addDays(`${m}-28`, 7).slice(0, 7)) months.push(m);
  const grid = months
    .map((m) => {
      const start = `${m}-01`;
      const len = daysBetween(start, addDays(`${m}-28`, 7).slice(0, 7) + "-01");
      const cells = [];
      for (let k = 0; k < weekdayOf(start); k++) cells.push(`<span class="e"></span>`);
      for (let k = 0; k < len; k++) {
        const d = addDays(start, k),
          t = byDate[d];
        if (!t) {
          cells.push(`<span class="e">${k + 1}</span>`);
          continue;
        }
        const fly = ["flight-out", "flight-back", "home"].includes(t.kind);
        cells.push(
          `<button type="button" data-day="${d}" class="${fly ? "fly" : "trip"} ${d === S.sel ? "sel" : ""}" aria-pressed="${d === S.sel}">${k + 1}<small>${fly ? "✈" : t.items.length ? `${t.items.length}곳` : t.kind === "arrive" ? "도착" : "쉼"}</small></button>`,
        );
      }
      return `<div class="month">${+m.slice(0, 4)}년 ${+m.slice(5)}월</div><div class="cal">${WD.map((w) => `<span class="wd">${w}</span>`).join("")}${cells.join("")}</div>`;
    })
    .join("");
  return `
  ${pic(heroKey(dest()), `${dest().name} 풍경`, { cls: "banner", eager: true, inner: `<div class="banner-txt"><small>${mdw(first)} ~ ${mdw(last)}</small><h1>${esc(dest().name)} 여행</h1></div>` })}
  <p class="lead">${esc(flight().carrier.name)} · ${esc(stay().name)} · 날짜를 누르면 그날 일정 표시</p>
  <div class="card">${grid}</div>
  <div class="card" id="day">${dayDetail(byDate[S.sel])}</div>
  <div class="card share-plan"><h3>여행 일정 공유</h3><p class="small">항공권·숙소·날짜별 일정을 한 페이지로</p>
    <div class="actions">${kakaoBtn("plan")}<button class="btn ghost" data-share="plan">링크 공유</button></div>
    <p class="small center" id="shared" role="status"></p></div>
  <div class="actions"><a class="btn ghost" href="#flight">항공권</a><a class="btn ghost" href="#stay">숙소</a><button class="btn ghost" data-act="reset">새 여행</button></div>`;
}

function dayDetail(d) {
  const f = flight();
  let body = "";
  if (d.kind === "flight-out" || (d.kind === "arrive" && legSummary(f.out).depDate === d.date))
    body += `<p>✈ ${legHtml(f.out)}</p>`;
  if (d.kind === "flight-back" || d.kind === "home") body += legHtml(f.back);
  if (d.kind === "arrive")
    body += `<p class="small">${legSummary(f.out).arrTime} 도착 → ${esc(stay().name)} 체크인</p>`;
  if (!["flight-out", "home"].includes(d.kind)) {
    body +=
      d.items
        .map(
          (p, n) => `
      <div class="place">
        ${p.custom ? `<div class="pic none place-pic custom" role="img" aria-label="${esc(p.name)}">${PIN}</div>` : pic(p.name, p.name, { cls: "place-pic" })}
        <div><strong>${esc(p.name)}</strong>${p.wish ? `<span class="badge">가고 싶은 곳</span>` : ""}</div>
        ${p.note ? `<div class="small">${esc(p.note)}</div>` : ""}
        <div class="links">${p.custom ? "" : `<a class="btn small" href="${earthUrl(p)}" target="_blank" rel="noopener">구글 어스로 보기</a>`}<a class="btn small ghost" href="${mapsUrl(dest().pois.find((x) => x.name === p.name) || p, dest().airport.city)}" target="_blank" rel="noopener">지도</a><button type="button" class="btn small ghost x" data-del-place="${n}">빼기</button></div>
      </div>`,
        )
        .join("") || `<p class="small">일정 없음</p>`;
    body += addPlace(d);
  }
  return `<h2>${mdw(d.date)}</h2>${body}`;
}

// 이날 더할 곳: 이 여행지 명소(다른 날에 있으면 이날로 옮김) + 목록에 없는 곳 직접 쓰기
function addPlace(d) {
  const on = new Map();
  for (const x of S.plan.days) for (const p of x.items) if (!p.custom) on.set(p.name, x.date);
  const list = dest().pois.filter((p) => on.get(p.name) !== d.date);
  const ex = `${dest().country}, ${(dest().pois[3] || dest().pois[0]).name}`; // 입력 예시(다낭이면 "베트남, 오행산")
  const chips = list
    .map(
      (p) =>
        `<button type="button" class="addp-chip" data-add-poi="${esc(p.name)}">${pic(p.name, p.name, { cls: "addp-pic", credit: false, size: 120 })}<b>${esc(p.name)}</b><small>${on.has(p.name) ? `${md(on.get(p.name))} 일정 → 이날로` : "일정에 없음"}</small></button>`,
    )
    .join("");
  return `<div class="addp"><h3>이날 더할 곳</h3>${chips ? `<div class="addp-row">${chips}</div>` : ""}
    <form id="f-place" class="inline"><input type="text" id="place" placeholder="직접 쓰기 (예. ${esc(ex)})" aria-label="목록에 없는 곳 직접 쓰기" autocomplete="off"><button class="btn small" type="submit">더하기</button></form></div>`;
}

// 직접 쓴 이름이 명소 이름과 똑같을 때만 명소로 본다("다리"가 "용다리"로 바뀌지 않게). "베트남, 오행산"처럼 앞에 붙인 지역은 떼고 본다.
function exactPoi(v) {
  const n = (x) => x.toLowerCase().replace(/\s+/g, "");
  const last = v.split(/[,，]/).pop();
  return dest().pois.find((p) => n(p.name) === n(v) || n(p.name) === n(last));
}

// 명소를 고른 날로: 다른 날에 있으면 거기서 빼고 옮긴다.
function addPoi(name) {
  const poi = dest().pois.find((p) => p.name === name);
  if (!poi) return;
  for (const x of S.plan.days) x.items = x.items.filter((p) => p.custom || p.name !== name);
  S.plan.days.find((x) => x.date === S.sel).items.push({ ...poi, wish: true });
}

function suggest() {
  return `
  <h1>기능 제안하기</h1>
  <p class="lead">취항지 추가 · 기능 제안 · 불편 사항</p>
  <form id="f-suggest" class="card" novalidate>
    <label for="sg-text">제안 내용</label>
    <textarea id="sg-text" required maxlength="2000" placeholder="예: 비행기가 지금 어디쯤 날고 있는지 지도로 보기"></textarea>
    <label for="sg-from">답장 받을 이메일 <span class="small">(선택, 답장용)</span></label>
    <input type="email" id="sg-from" autocomplete="email">
    <p class="hp" aria-hidden="true"><label>비워 두세요 <input id="sg-bot" tabindex="-1" autocomplete="off"></label></p>
    <p class="err" id="sg-err" role="alert"></p>
    <div class="actions"><button class="btn" type="submit" id="sg-send">보내기</button></div>
  </form>
  <div class="mailbox"><p class="small">보내기가 안 되면 <strong>${CONTACT}</strong>으로 메일을 보내 주세요.</p>
  <p><button type="button" class="btn small ghost" data-act="copy-mail">주소 복사</button> <span class="small" id="copied" role="status"></span></p></div>`;
}

function credits() {
  const used = Object.entries(PHOTOS);
  return `
  <h1>사진 출처</h1>
  <p class="lead">사진은 모두 위키미디어 공용의 자유 이용 허락 사진(CC0, 퍼블릭 도메인, CC BY, CC BY-SA)을 줄여서 사용. 숙소 사진은 근처 명소</p>
  <ul class="credits">${used
    .map(
      ([k, p]) => `<li>
    <img src="${p.src}" alt="" loading="lazy" decoding="async">
    <div><strong>${esc(k.startsWith("hero:") ? `${DESTINATIONS.find((d) => d.id === k.slice(5))?.name || k} 대표 사진` : k)}</strong>
    <div class="small"><a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.title.replace(/^File:/, ""))}</a></div>
    <div class="small">${esc(p.artist)} · ${p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license)}</div></div>
  </li>`,
    )
    .join("")}</ul>`;
}

// 갈 수 없는 화면에서 옮길 때는 기록을 남기지 않는다(뒤로 가기가 같은 화면에 갇히지 않게).
function redirect(to) {
  queueMicrotask(() => {
    history.replaceState(null, "", `#${to}`);
    here = to;
    render();
    window.scrollTo(0, 0);
  });
  return "";
}

const VIEWS = {
  home,
  input,
  pick,
  flight: flightPage,
  pay: payPage,
  staypay: stayPayPage,
  stay: stayPage,
  calendar: calendarPage,
  suggest,
  credits,
  room: roomPage,
  reserve: reservePage,
};

function render() {
  const name = location.hash.slice(1) || "home";
  const view = VIEWS[name] || home;
  pageview(VIEWS[name] ? name : "home");
  // 다시 그릴 때 이미 받아서 보이는 사진은 그 img를 그대로 옮겨 쓴다(새 img로 바뀌며 깜빡이지 않게).
  const keep = new Map();
  app.querySelectorAll("img").forEach((i) => {
    if (!i.complete || !i.naturalWidth) return;
    const k = i.getAttribute("src") + i.getAttribute("sizes");
    keep.set(k, [...(keep.get(k) || []), i]);
  });
  app.innerHTML = view();
  app.querySelectorAll("img").forEach((n) => {
    const old = keep.get(n.getAttribute("src") + n.getAttribute("sizes"))?.shift();
    if (old) {
      old.alt = n.alt;
      n.replaceWith(old);
    }
  });
  document.body.classList.toggle("home", view === home);
  document.body.classList.toggle("has-trip", Boolean(S.booking?.stay));
  solidTop();
  hscroll(); // 줄을 감싸며 옮기면 가로 위치가 풀리니 날짜 띠 가운데 맞추기보다 먼저
  // 날짜 띠는 옆으로 넘기는 줄이라, 고른 날짜가 가운데 오게 한다.
  document.querySelectorAll(".dstrip").forEach((s) => {
    const on = s.querySelector(".on");
    if (on) s.scrollLeft = on.offsetLeft - (s.clientWidth - on.offsetWidth) / 2;
  });
  if (name === "input") updateSpan();
  if (app.querySelector("[data-kakao]")) loadSdk().catch(() => {});
  save();
}

// 옆으로 넘기는 줄에 ‹ › 버튼. 마우스로는 밀어 넘길 수 없어서 데스크톱에서만 보인다(CSS). 끝에 닿은 쪽 버튼은 숨긴다.
const ARROW = (d) =>
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function hscroll() {
  app.querySelectorAll(".strip, .dstrip, .sortbar, .addp-row").forEach((el) => {
    const box = document.createElement("div");
    box.className = "hs";
    el.replaceWith(box);
    box.innerHTML = `<button type="button" class="hs-btn prev" aria-label="이전" hidden>${ARROW("M15 5l-7 7 7 7")}</button><button type="button" class="hs-btn next" aria-label="다음" hidden>${ARROW("M9 5l7 7-7 7")}</button>`;
    box.prepend(el);
    const [prev, next] = box.querySelectorAll(".hs-btn");
    const update = () => {
      prev.hidden = el.scrollLeft < 4;
      next.hidden = el.scrollLeft + el.clientWidth > el.scrollWidth - 4;
    };
    const move = (dir) =>
      el.scrollBy({
        left: dir * el.clientWidth * 0.8,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    el.addEventListener("scroll", update, { passive: true });
    el.hsUpdate = update;
    new ResizeObserver(update).observe(el);
  });
}

// 홈에서는 상단바가 사진 위에 떠 있다가, 사진을 지나면 흰 바가 된다.
const topBar = document.querySelector(".top");
function solidTop() {
  const hero = document.querySelector(".hero");
  // 사진 위 글씨·버튼이 상단바 밑으로 들어가기 시작하면 흰 바로 바꾼다(겹쳐 보이지 않게).
  const txt = hero?.querySelector(".hero-txt");
  topBar.classList.toggle(
    "solid",
    !document.body.classList.contains("home") || !txt || txt.getBoundingClientRect().top < topBar.offsetHeight,
  );
}
window.addEventListener("scroll", solidTop, { passive: true });

// 입력 화면 날짜 칸 글자. 휴대폰 기본 날짜 칸은 폭이 줄지 않아 두 칸이 겹쳐서 숙소 검색처럼 글자 위에 투명한 날짜 입력을 겹친다.
const dlabel = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d || "") ? mdw(d) : "날짜 선택");
function updateSpan() {
  const out = document.getElementById("out")?.value,
    ret = document.getElementById("ret")?.value;
  for (const [id, v] of [
    ["out-l", out],
    ["ret-l", ret],
  ]) {
    const b = document.getElementById(id);
    if (b) b.textContent = dlabel(v);
  }
  const el = document.getElementById("span");
  if (el && out && ret) el.textContent = ret > out ? `${daysBetween(out, ret)}박 ${daysBetween(out, ret) + 1}일` : "";
}

function go(name) {
  if (location.hash.slice(1) === name) render();
  else location.hash = name;
  window.scrollTo(0, 0);
}

// ---------- 이벤트 ----------

// 숙소 검색 조건: 위치·날짜·인원·객실을 바꾸는 즉시 목록과 가격에 반영한다(검색 칸은 열린 채로).
let ssumOpen = false;
function applyStaySearch() {
  const v = (id) => document.getElementById(id).value;
  const inDate = v("sq-in"),
    outDate = v("sq-out"),
    c = stayContext();
  const err =
    !inDate || !outDate
      ? "체크인·체크아웃 날짜를 골라 주세요."
      : outDate <= inDate
        ? "체크아웃은 체크인보다 뒤로 골라 주세요."
        : inDate < c.first || outDate > c.last
          ? `여행 기간(${md(c.first)}~${md(c.last)}) 안에서 골라 주세요.`
          : "";
  if (err) {
    document.getElementById("sq-err").textContent = err;
    return;
  }
  const adults = +v("sq-adults");
  const rooms = Math.min(3, adults, Math.max(+v("sq-rooms"), Math.ceil(adults / 2))); // 객실 하나에 최대 2명, 객실 수는 성인 수 이하
  S.stayQ = { inDate, outDate, adults, rooms, near: v("sq-near") };
  S.stayId = null;
  S.roomKey = null;
  ssumOpen = true;
  render();
}
app.addEventListener(
  "toggle",
  (e) => {
    if (e.target.classList?.contains("ssum")) ssumOpen = e.target.open;
  },
  true,
);

app.addEventListener("click", (e) => {
  const t = e.target.closest("button, a");
  if (!t) return;
  const d = t.dataset;
  if ("hometag" in d) {
    track("chip_click", { chip: d.hometag || "all" });
    // 홈 여행지 줄: 다시 그리지 않고 숨기기·순서만 바꾼다.
    t.parentElement.querySelectorAll("[data-hometag]").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
    // 해당 여행지만 남기고, 칩마다 정한 대표 여행지를 앞으로(사진은 그대로 옮겨서 다시 받지 않음)
    const c = HOME_CHIPS.find((x) => x.key === d.hometag),
      strip = document.querySelector(".dests .strip");
    const rank = (id) => {
      const k = c ? c.ids.indexOf(id) : -1;
      return k >= 0 ? k : 100 + DESTINATIONS.findIndex((y) => y.id === id);
    };
    const tiles = [...strip.querySelectorAll(".tile")];
    tiles.forEach((x) => {
      x.hidden = Boolean(c) && !c.ids.includes(x.dataset.start);
    });
    strip.append(...tiles.sort((a, b) => rank(a.dataset.start) - rank(b.dataset.start)));
    strip.scrollLeft = 0;
    strip.hsUpdate?.();
    return;
  }
  if (d.start) {
    track("dest_click", { id: d.start });
    const x = DESTINATIONS.find((y) => y.id === d.start);
    askNewTrip().then((ok) => {
      if (!ok) return;
      S = fresh();
      S.input.wishes = [x.name];
      S.input.tags = x.tags.slice(0, 2);
      S.input.warm = x.febHigh >= 20;
      go("input");
    });
  } else if (d.tag) {
    const tags = S.input.tags;
    S.input.tags = tags.includes(d.tag) ? tags.filter((x) => x !== d.tag) : [...tags, d.tag];
    t.setAttribute("aria-pressed", S.input.tags.includes(d.tag));
    save();
  } else if (d.warm) {
    S.input.warm = !S.input.warm;
    t.setAttribute("aria-pressed", S.input.warm);
    save();
  } else if (d.dest && d.dest !== S.destId)
    askNewTrip().then((ok) => {
      if (ok) {
        dropTrip();
        S.destId = d.dest;
        S.fsel = null;
        render();
      }
    });
  else if (d.fstep) {
    const F = fsel();
    F.step = d.fstep;
    F.open = null;
    go("flight");
  } else if (d.fdate) setFlightDate(d.fdir, d.fdate);
  else if (d.fsort) {
    fsel().sort = d.fsort;
    render();
  } else if (d.fopen) {
    const F = fsel();
    F.open = F.open?.id === d.fopen && F.open.cabin === d.fcabin ? null : { id: d.fopen, cabin: d.fcabin };
    const y = t.getBoundingClientRect().top;
    render();
    const again = document.querySelector(`[data-fopen="${d.fopen}"][data-fcabin="${d.fcabin}"]`);
    if (again) window.scrollBy(0, again.getBoundingClientRect().top - y);
  } else if (d.seat) {
    const F = fsel();
    F.seats ||= {};
    const cur = F.seats[d.sdir] || [];
    F.seats[d.sdir] = cur.includes(d.seat) ? cur.filter((x) => x !== d.seat) : [...cur, d.seat].slice(-pax());
    F.seatOpen = d.sdir;
    render();
  } else if (d.fpick) {
    const F = fsel();
    F[d.fdir] = { id: d.fpick, cabin: d.fcabin, fare: d.ffare };
    F.seats = { ...(F.seats || {}), [d.fdir]: [] };
    F.open = null;
    F.step = d.fdir === "out" ? "back" : "review";
    go("flight");
  } else if (d.sfilter) {
    const f = sf();
    f[d.sfilter] = !f[d.sfilter];
    render();
  } else if (d.sopen) {
    S.stayOpen = d.sopen;
    go("room");
  } else if (d.sroom) {
    S.stayId = S.stayOpen;
    S.roomKey = d.sroom;
    render();
  } else if (d.paym) {
    S.payMethod = d.paym;
    render();
  } else if (d.act === "pay-flight" && flight()) {
    if (!document.getElementById("pay-ok")?.checked) {
      document.getElementById("pay-err").textContent = "운임 규정과 예약 조건을 확인해 주세요.";
      return;
    }
    t.disabled = true;
    t.textContent = "결제 처리 중…";
    setTimeout(() => {
      track("flight_paid");
      S.booking = { flight: code(`f|${fsel().out.id}|${fsel().back.id}|${Date.now()}`) };
      S.plan = buildPlan(flight());
      S.stayId = null;
      S.roomKey = null;
      S.stayQ = null;
      go("flight");
    }, 1200);
  } else if (d.act === "loc-toggle") {
    const list = t.parentElement.querySelector(".loc-list");
    list.hidden = !list.hidden;
    t.setAttribute("aria-expanded", String(!list.hidden));
  } else if (d.loc != null) {
    document.getElementById("sq-near").value = d.loc;
    document.getElementById("sq-near-l").textContent = t.textContent.trim();
    t.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
    t.parentElement.hidden = true;
    t.closest(".loc").querySelector(".loc-btn").setAttribute("aria-expanded", "false");
    applyStaySearch();
  } else if (d.step) {
    const inp = document.getElementById(d.step),
      max = +inp.dataset.max;
    const v = Math.min(max, Math.max(1, +inp.value + +d.d));
    inp.value = v;
    document.getElementById(`${d.step}-v`).textContent = v;
    t.parentElement.querySelectorAll(".st-btn").forEach((b) => {
      b.disabled = b.dataset.d === "-1" ? v <= 1 : v >= max;
    });
    if (d.step === "in-adults") {
      S.input.adults = v;
      save();
    } else applyStaySearch();
  } else if (d.act === "stay-done") {
    ssumOpen = false;
    render();
  } else if (d.act === "pay-stay" && stay()) {
    if (!document.getElementById("pay-ok")?.checked) {
      document.getElementById("pay-err").textContent = "취소 규정과 예약 조건을 확인해 주세요.";
      return;
    }
    t.disabled = true;
    t.textContent = "결제 처리 중…";
    setTimeout(() => {
      track("stay_paid");
      S.booking.stay = code(`s|${S.stayId}|${S.roomKey}|${Date.now()}`);
      go("stay");
    }, 1200);
  } else if (d.day) {
    S.sel = d.day;
    render();
    document.getElementById("day")?.scrollIntoView({ block: "start" });
  } else if (d.addPoi != null) {
    track("place_add");
    addPoi(d.addPoi);
    render();
  } else if (d.delPlace != null) {
    S.plan.days.find((x) => x.date === S.sel).items.splice(+d.delPlace, 1);
    render();
  } else if (d.kakao) {
    track("share_kakao", { kind: d.kakao });
    shareKakao(shareInfo(d.kakao), say);
  } else if (d.share) {
    track("share_link", { kind: d.share });
    shareLink(shareInfo(d.share), say);
  } else if (d.save) {
    track("save_image", { kind: d.save });
    saveImage(shareInfo(d.save), PHOTOS[heroKey(dest())], say);
  } else if (d.act === "again") render();
  else if (d.act === "reset")
    askNewTrip().then((ok) => {
      if (ok) {
        S = fresh();
        go("input");
      }
    });
  else if (d.act === "copy-mail") {
    navigator.clipboard?.writeText(CONTACT).then(
      () => {
        document.getElementById("copied").textContent = "복사됨";
      },
      () => {
        document.getElementById("copied").textContent = "주소를 길게 눌러 복사해 주세요";
      },
    );
  }
});

function syncDates() {
  const out = document.getElementById("out"),
    ret = document.getElementById("ret");
  if (out && ret) {
    S.input.out = out.value;
    S.input.ret = ret.value;
  }
}

// 컴퓨터 브라우저는 날짜 칸 글자를 눌러도 달력이 안 떠서 직접 띄운다.
app.addEventListener("click", (e) => {
  if (e.target.matches(".dpick input")) {
    try {
      e.target.showPicker?.();
    } catch {}
  }
});
app.addEventListener("change", (e) => {
  if (e.target.id === "ssort") {
    sf().sort = e.target.value;
    render();
  }
  // 숙소 날짜 칸: 보이는 글자는 "2/16(화)"이고, 위에 투명한 날짜 입력이 겹쳐 있어 누르면 달력이 뜬다.
  if (e.target.id === "sq-in" || e.target.id === "sq-out") applyStaySearch();
  if (e.target.id === "pay-ok") document.getElementById("pay-err").textContent = "";
});
// 출국일을 바꾸면 귀국편 출발일도 같은 일정 길이만큼 뒤로 옮긴다(항공권 사이트처럼). 길이가 이상하면 기본 10일.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
function shiftReturn(outEl) {
  const ret = document.getElementById("ret"),
    prev = outEl.dataset.prev || outEl.defaultValue;
  if (!ret || !ISO.test(outEl.value) || outEl.value === prev) return;
  const len = ISO.test(prev) && ISO.test(ret.value) ? daysBetween(prev, ret.value) : 0;
  ret.value = addDays(outEl.value, len >= 2 && len <= 30 ? len : 10);
  outEl.dataset.prev = outEl.value;
}
for (const t of ["input", "change"])
  app.addEventListener(t, (e) => {
    if (e.target.id === "out") shiftReturn(e.target);
    if (e.type === "change" && e.target.dataset.fpick && /^\d{4}-\d{2}-\d{2}$/.test(e.target.value))
      setFlightDate(e.target.dataset.fpick, e.target.value);
    if (e.target.id === "out" || e.target.id === "ret") updateSpan();
  });

app.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "f-input") {
    const prev = { ...S.input };
    syncDates();
    const { out, ret } = S.input,
      err = document.getElementById("err");
    if (!out || !ret) return void (err.textContent = "출국일과 귀국편 출발일을 넣어 주세요.");
    if (out < todayLocal()) return void (err.textContent = "출국일은 오늘 이후로 골라 주세요.");
    const n = daysBetween(out, ret);
    if (n < 2) return void (err.textContent = "귀국편 출발일은 출국일보다 이틀 이상 뒤로 골라 주세요.");
    if (n > 30) return void (err.textContent = "30일 이내 일정으로 넣어 주세요.");
    askNewTrip().then((ok) => {
      if (!ok) {
        S.input = prev;
        save();
        render();
        return;
      } // 내 여행 유지: 입력도 예약 때 값으로
      S.destId = null;
      S.fsel = null;
      S.stayId = null;
      S.roomKey = null;
      S.stayOpen = null;
      S.stayQ = null;
      S.booking = null;
      S.plan = null;
      go("pick");
    });
  } else if (f.id === "f-place") {
    const v = document.getElementById("place").value.trim();
    if (!v) return;
    const poi = exactPoi(v); // 명소 이름을 그대로 쳤으면 사진·좌표 있는 명소로 넣는다
    if (poi) addPoi(poi.name);
    else
      S.plan.days
        .find((x) => x.date === S.sel)
        .items.push({ name: v.slice(0, 60), wish: true, custom: true, note: "직접 넣은 곳" });
    render();
  } else if (f.id === "f-suggest") {
    sendSuggestion();
  }
});

// 기능 제안은 Netlify Forms로 받는다. index.html에 같은 이름의 숨은 폼이 있어야 Netlify가 폼을 알아본다.
// 내용은 Netlify 관리 화면 Forms 탭에 쌓이고, 알림을 켜 두면 메일로도 온다.
async function sendSuggestion() {
  const err = document.getElementById("sg-err"),
    btn = document.getElementById("sg-send");
  const message = document.getElementById("sg-text").value.trim(),
    email = document.getElementById("sg-from").value.trim();
  if (!message) return void (err.textContent = "제안 내용을 적어 주세요.");
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return void (err.textContent = "이메일 주소를 확인해 주세요.");
  err.textContent = "";
  btn.disabled = true;
  btn.textContent = "보내는 중…";
  const body = new URLSearchParams({
    "form-name": "suggest",
    message,
    email,
    "bot-field": document.getElementById("sg-bot").value,
  });
  try {
    const r = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    if (!r.ok) throw new Error(r.status);
    app.innerHTML = `<h1>제안 접수 완료</h1>${email ? `<p class="lead">답장이 필요하면 입력한 이메일로 연락드림</p>` : ""}
      <div class="actions"><a class="btn" href="#home">처음으로</a><button class="btn ghost" data-act="again">하나 더 보내기</button></div>`;
  } catch {
    btn.disabled = false;
    btn.textContent = "보내기";
    err.textContent = `전송 실패. 잠시 뒤 다시 시도하거나 ${CONTACT}으로 메일 주세요`;
  }
}

// 뒤로 가기: 사이트 안에서 화면을 옮긴 적이 있으면 브라우저 뒤로, 처음 연 화면이면 홈으로.
let moves = 0,
  here = location.hash.slice(1) || "home";

// 예약 사이트에서 흔한 확인 창. 고르면 true(확인)/false(취소).
function ask({ title, body, ok, cancel }) {
  const d = document.createElement("dialog");
  d.className = "ask";
  d.innerHTML = `<h3>${esc(title)}</h3><p>${esc(body)}</p><div class="ask-b"><button type="button" class="btn ghost" value="0">${esc(cancel)}</button><button type="button" class="btn" value="1">${esc(ok)}</button></div>`;
  document.body.append(d);
  d.showModal();
  return new Promise((done) => {
    const end = (v) => {
      d.close();
      d.remove();
      done(v);
    };
    d.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) end(b.value === "1");
      else if (e.target === d) end(false);
    });
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      end(false);
    });
  });
}

// 예약이 있는데 새 여행을 시작하거나 여행지를 바꾸면 먼저 묻는다(묻지 않고 지우거나, 예전 예약이 남지 않게).
function askNewTrip() {
  if (!S.booking) return Promise.resolve(true);
  return ask({
    title: "새 여행을 시작할까요?",
    body: "지금 예약한 항공권·숙소와 일정이 지워집니다.",
    ok: "새 여행 시작",
    cancel: "내 여행 유지",
  });
}
function dropTrip() {
  S.booking = null;
  S.plan = null;
  S.stayId = null;
  S.roomKey = null;
  S.stayOpen = null;
  S.stayQ = null;
  save();
}

// 숙소 예매 중(항공권만 예매됨)에 항공권 쪽으로 돌아가면, 항공권을 다시 예매할지 묻는다.
const STAY_STEPS = ["stay", "room", "reserve", "staypay"];
const midStay = () => Boolean(S.booking?.flight && !S.booking.stay);
async function askRebook() {
  const yes = await ask({
    title: "항공권을 다시 예매할까요?",
    body: "다시 예매하면 현재 항공권 예약이 취소됩니다. 선택한 항공편 정보는 그대로 유지됩니다.",
    ok: "다시 예매",
    cancel: "숙소 예매 계속",
  });
  if (!yes) return false;
  S.booking = null;
  S.plan = null;
  S.stayId = null;
  S.roomKey = null;
  S.stayOpen = null;
  S.stayQ = null;
  fsel().step = "review";
  save();
  return true;
}

document.querySelector(".top .back").addEventListener("click", async () => {
  if (here === "stay" && midStay()) {
    if (await askRebook()) {
      location.hash = "flight";
    }
    return;
  }
  if (moves > 0) {
    moves -= 2;
    history.back();
  } else location.hash = "home";
});
window.addEventListener("hashchange", async () => {
  const to = location.hash.slice(1) || "home",
    from = here;
  if (midStay() && ((STAY_STEPS.includes(from) && (to === "flight" || to === "pay")) || to === "pay")) {
    history.replaceState(null, "", `#${from}`); // 일단 숙소 화면에 머문다
    if (!(await askRebook())) return;
    history.replaceState(null, "", "#flight");
  }
  here = location.hash.slice(1) || "home";
  moves++;
  ssumOpen = false;
  render();
  window.scrollTo(0, 0);
});
render();
