// 공유 링크로 들어온 사람에게 보여 주는 항공권·숙소 카드와 여행 일정.
// 내용은 링크의 ?뒤(편명·날짜·예약 번호·명소 번호 등)에서 읽는다. 서버에 저장하지 않는다.
import { DESTINATIONS } from "./data.js";
import { addDays, daysBetween, earthUrl, weekdayOf } from "./geo.js";
import { PHOTOS } from "./photos.js";
import { BOARDING_NOTE, SITE_URL, decodeDays, readShareParams } from "./share.js";
import qrcode from "./vendor/qrcode.js";

const main = document.getElementById("app");
const { dest: id, kind } = main.dataset;
const d = DESTINATIONS.find((x) => x.id === id);
const i = readShareParams(kind, location.search);
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const ok = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const mdw = (s) => {
  if (!ok(s)) return "";
  const [, m, dd] = s.split("-");
  return `${+m}/${+dd}(${WD[weekdayOf(s)]})`;
};
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function photo(inner, key = `hero:${id}`, alt = `${d.name} 풍경`) {
  const p = PHOTOS[key];
  if (!p) return "";
  return `<figure class="pic ticket-pic"><img src="/${p.src}" alt="${esc(alt)}">${inner}<figcaption>사진 ${esc(p.artist)} · ${esc(p.license)}</figcaption></figure>`;
}

function qr() {
  const q = qrcode(0, "M");
  q.addData(SITE_URL);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: "여행갔다옴 사이트로 가는 QR 코드" });
}

function flightTicket() {
  const plus = i.arrDate && i.arrDate !== i.date ? "<sup>+1</sup>" : "";
  return `
  <div class="ticket">
    ${photo(`<span class="to">${esc(d.airport.city)}<small>${esc(d.airport.code)}</small></span>`)}
    <div class="head"><span>가는 편 · ${esc(i.carrier)}</span><span>${esc(i.flights)}</span></div>
    <div class="body"><div class="leg">
      <div><div class="t">${esc(i.dep)}</div><div class="c">ICN 인천 · ${mdw(i.date)}</div></div>
      <div class="mid"><i></i>${esc(d.airport.code)}</div>
      <div class="r"><div class="t">${esc(i.arr)}${plus}</div><div class="c">${esc(d.airport.code)} ${esc(d.airport.city)} · ${mdw(i.arrDate)}</div></div>
    </div></div>
    <div class="stub"><div><div class="small">예약 번호</div><div class="code">${esc(i.code)}</div></div><div><div class="small">좌석</div><div class="code">${esc(i.seat)}</div></div><div><div class="small">등급</div><div class="code">${esc(i.cabin)}</div></div></div>
    <div class="qr">${qr()}<small>${BOARDING_NOTE}</small></div>
  </div>`;
}

function stayTicket(name, n, code) {
  return `
  <div class="ticket stay">
    ${photo(`<span class="to">${esc(d.name)}</span>`)}
    <div class="head"><span>${esc(name)}</span><span>${esc(n)}박</span></div>
    <div class="body">
      <p><strong>체크인</strong> ${mdw(i.inDate)} 15:00 이후 · <strong>체크아웃</strong> ${mdw(i.outDate)} 11:00까지</p>
      <p class="small">${esc(i.room)}</p>
    </div>
    <div class="stub"><div><div class="small">예약 번호</div><div class="code">${esc(code)}</div></div><div><div class="small">숙박</div><div class="code">${esc(n)}박</div></div></div>
  </div>`;
}

const flightCard = () =>
  `<span class="done-mark">예매 완료</span><h1>${esc(d.airport.city)}행 항공권</h1>${flightTicket()}${i.backFlights ? backLeg() : ""}`;
const stayCard = () =>
  `<span class="done-mark">예약 확정</span><h1>${esc(d.name)} 숙소 예약</h1>${stayTicket(i.name, i.n, i.code)}`;

// ---------- 여행 일정 ----------
function backLeg() {
  const plus = i.backArrDate && i.backArrDate !== i.backDate ? "<sup>+1</sup>" : "";
  return `<div class="ticket back-leg">
    <div class="head"><span>오는 편 · ${esc(i.backCarrier)}</span><span>${esc(i.backFlights)}</span></div>
    <div class="body"><div class="leg">
      <div><div class="t">${esc(i.backDep)}</div><div class="c">${esc(d.airport.code)} ${esc(d.airport.city)} · ${mdw(i.backDate)}</div></div>
      <div class="mid"><i></i>ICN</div>
      <div class="r"><div class="t">${esc(i.backArr)}${plus}</div><div class="c">ICN 인천 · ${mdw(i.backArrDate)}</div></div>
    </div></div>
    ${i.backSeat ? `<div class="stub"><div><div class="small">예약 번호</div><div class="code">${esc(i.code)}</div></div><div><div class="small">좌석</div><div class="code">${esc(i.backSeat)}</div></div><div><div class="small">등급</div><div class="code">${esc(i.cabin)}</div></div></div>` : ""}
    <div class="qr">${qr()}<small>${BOARDING_NOTE}</small></div>
  </div>`;
}

function place(p) {
  const ph = PHOTOS[p.name];
  const img = ph
    ? `<img src="/${ph.src.replace(/^img\//, "img/s/")}" alt="${esc(p.name)}" loading="lazy" decoding="async">`
    : `<span class="noimg"></span>`;
  const sub = p.custom ? "직접 넣은 곳" : esc(p.note || "");
  const link = p.custom
    ? ""
    : `<a class="small" href="${earthUrl(p)}" target="_blank" rel="noopener">구글 어스로 보기</a>`;
  return `<li class="it-place">${img}<div><b>${esc(p.name)}</b><div class="small">${sub}</div>${link}</div></li>`;
}

function dayBody(x) {
  if (x.kind === "flight-out") return `<p class="it-fly">✈ 인천 ${esc(i.dep)} 출발 · ${esc(i.flights)}</p>`;
  if (x.kind === "home") return `<p class="it-fly">✈ 인천 ${esc(i.backArr)} 도착</p>`;
  let s = "";
  if (x.kind === "arrive")
    s += `<p class="it-fly">✈ ${esc(d.airport.city)} ${esc(i.arr)} 도착 → ${esc(i.stayName)} 체크인</p>`;
  if (x.kind === "flight-back")
    s += `<p class="it-fly">✈ ${esc(d.airport.city)} ${esc(i.backDep)} 출발 · ${esc(i.backFlights)}</p>`;
  if (x.items.length) s += `<ul class="it-places">${x.items.map(place).join("")}</ul>`;
  else if (x.kind !== "flight-back" && x.kind !== "arrive") s += `<p class="small">쉬어 가는 날</p>`; // 도착하는 날은 위 도착 줄로 충분
  return s;
}

function planCard() {
  const days = decodeDays(i, d.pois, addDays);
  const count = days.reduce((s, x) => s + x.items.length, 0);
  const span = ok(i.backDate) ? daysBetween(i.date, i.backDate) + 1 : days.length;
  return `
  <span class="done-mark">여행 일정</span>
  <h1>${esc(d.name)} 여행 일정</h1>
  <p class="lead">${mdw(i.date)} ~ ${mdw(i.backDate)} · ${esc(i.n)}박 ${span}일 · 명소 ${count}곳</p>
  <h2 class="sec">항공권</h2>
  ${flightTicket()}
  ${backLeg()}
  <h2 class="sec">숙소</h2>
  ${stayTicket(i.stayName, i.n, i.stayCode)}
  <h2 class="sec">날짜별 일정</h2>
  <ol class="itin">${days
    .map(
      (x, k) => `
    <li><div class="it-h"><b>${k + 1}일차</b><span>${mdw(x.date)}</span></div>${dayBody(x)}</li>`,
    )
    .join("")}</ol>`;
}

const filled =
  kind === "flight"
    ? i.code && ok(i.date)
    : kind === "stay"
      ? i.code && ok(i.inDate)
      : i.code && ok(i.date) && ok(i.start) && i.days;
const card = { flight: flightCard, stay: stayCard, plan: planCard }[kind];
main.innerHTML = `${d && filled && card ? card() : `<h1>여행갔다옴</h1><p class="lead">링크에 예약 내용 없음</p>`}
  <div class="actions"><a class="btn" href="/">나도 가상 여행 떠나기</a></div>`;
