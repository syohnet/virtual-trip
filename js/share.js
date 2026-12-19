// 항공권·숙소 공유: 메시지 문구, 공유 링크, 휴대폰에 저장할 이미지.
// 공유 링크는 s/<여행지>/<flight|stay>/ 페이지로 가고, 그 페이지 <head>의 오픈 그래프 태그 덕분에
// 카카오톡·X에서 사진 카드로 보인다(scripts/make_share_pages.py가 만든다).
import { weekdayOf } from "./geo.js";
import qrcode from "./vendor/qrcode.js";

export const SITE_URL = "https://www.gatdaom.com/";
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const md = (d) => {
  const [, m, dd] = d.split("-");
  return `${+m}/${+dd}`;
};
const mdw = (d) => `${md(d)}(${WD[weekdayOf(d)]})`;

// 링크에 담는 항목. 짧은 키를 쓴다.
const KEYS = {
  // 가는 편 + 오는 편(r…). 오는 편 키가 없는 예전 링크는 가는 편만 보인다.
  flight: {
    c: "carrier",
    f: "flights",
    dd: "date",
    dt: "dep",
    ad: "arrDate",
    at: "arr",
    s: "seat",
    k: "cabin",
    b: "code",
    rc: "backCarrier",
    rf: "backFlights",
    rd: "backDate",
    rt: "backDep",
    rad: "backArrDate",
    rat: "backArr",
    rs: "backSeat",
  },
  stay: { n: "name", r: "room", i: "inDate", o: "outDate", nn: "n", b: "code" },
};
// 여행 일정: 가는 편(항공권 키 그대로) + 오는 편 + 숙소 + 날짜별 명소.
KEYS.plan = {
  ...KEYS.flight,
  sn: "stayName",
  sr: "room",
  si: "inDate",
  so: "outDate",
  snn: "n",
  sb: "stayCode",
  ds: "start",
  p: "days",
  x: "custom",
};
const MAX = { days: 900, custom: 400 };

// 날짜별 일정을 짧은 글자로: 날마다 종류 한 글자 + 명소 번호(여행지 pois 순서, 36진수).
// 직접 넣은 장소는 x에 이름으로 두고 "x번호"로 가리킨다. 예: "o.a3,4.s0,1,x0.b"
const KIND = { "flight-out": "o", arrive: "a", stay: "s", "flight-back": "b", home: "h" };
const KIND_OF = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [v, k]));

export function encodeDays(days, pois) {
  const custom = [];
  const p = days
    .map(
      (d) =>
        (KIND[d.kind] || "s") +
        d.items
          .map((it) => {
            const n = pois.findIndex((x) => x.name === it.name);
            if (n >= 0) return n.toString(36);
            custom.push(String(it.name).replace(/[|]/g, " ").slice(0, 40));
            return `x${custom.length - 1}`;
          })
          .join(","),
    )
    .join(".");
  return { start: days[0].date, days: p, custom: custom.join("|") };
}

export function decodeDays({ start, days, custom }, pois, addDays) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !days) return [];
  const xs = custom ? custom.split("|") : [];
  return days
    .split(".")
    .slice(0, 40)
    .map((s, i) => ({
      date: addDays(start, i),
      kind: KIND_OF[s[0]] || "stay",
      items: s
        .slice(1)
        .split(",")
        .filter(Boolean)
        .map((t) =>
          t[0] === "x"
            ? xs[+t.slice(1)]
              ? { name: xs[+t.slice(1)], custom: true }
              : null
            : pois[parseInt(t, 36)] || null,
        )
        .filter(Boolean),
    }));
}

export function shareUrl(info) {
  const q = new URLSearchParams();
  for (const [k, field] of Object.entries(KEYS[info.kind])) q.set(k, info[field]);
  return `${SITE_URL}s/${info.d}/${info.kind}/?${q}`;
}

export function readShareParams(kind, search) {
  const q = new URLSearchParams(search),
    out = { kind };
  for (const [k, field] of Object.entries(KEYS[kind])) out[field] = (q.get(k) || "").slice(0, MAX[field] || 80);
  return out;
}

export function shareText(info) {
  if (info.kind === "flight") {
    return [
      `[여행갔다옴] ${info.city}행 항공권`,
      `${mdw(info.date)} ${info.dep} ${info.fromCity} 출발 → ${info.arr} ${info.city} 도착`,
      `${info.carrier} ${info.flights} · 좌석 ${info.seat}`,
      `예약 번호 ${info.code}`,
    ].join("\n");
  }
  return [
    `[여행갔다옴] ${info.area} 숙소 예약 확정`,
    `${info.name} · ${info.room}`,
    `${mdw(info.inDate)} 체크인 ~ ${mdw(info.outDate)} 체크아웃 · ${info.n}박`,
    `예약 번호 ${info.code}`,
  ].join("\n");
}

// 링크 공유: 심리검사 앱처럼 링크만 보낸다. 메신저가 링크 페이지의 미리보기 카드(사진·제목)를 띄운다.
// 누르면 공유 창 없이 바로 복사한다(2026-12-13 이슈 #2). 카카오톡 같은 앱 안 브라우저처럼
// clipboard API가 막힌 곳은 숨은 글상자를 골라 복사하고, 그것도 안 되면 주소를 보여 준다.
export async function shareLink(info, say) {
  const url = shareUrl(info);
  if (await copyText(url)) say("링크 복사됨. 메신저에 붙여 넣으면 카드로 표시");
  else say(`복사가 안 되는 브라우저. 주소를 길게 눌러 복사해 주세요: ${url}`);
}

function copyByTextarea(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.append(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  ta.remove();
  return ok;
}

async function copyText(text) {
  if (!navigator.clipboard?.writeText) return copyByTextarea(text);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyByTextarea(text);
  }
}

// 이미지 저장: 휴대폰이면 공유 창(이미지 저장·인스타그램), 아니면 파일 내려받기.
export async function saveImage(info, photo, say) {
  say("이미지를 만드는 중…");
  const blob = await drawCard(info, photo);
  const ymd = (info.kind === "flight" ? info.date : info.inDate).replaceAll("-", "");
  const name =
    info.kind === "flight" ? `gatdaom-boarding-pass-${info.to}-${ymd}.png` : `gatdaom-hotel-${info.d}-${ymd}.png`;
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      say("");
      return;
    } catch (e) {
      if (e.name === "AbortError") return void say("");
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  say("이미지 저장됨. 사진첩이나 다운로드 폴더 확인");
}

// ---------- 이미지 그리기 (1080×1920, 휴대폰 화면·인스타그램 스토리 비율) ----------

const W = 1080,
  H = 1920,
  SEA = "#2a5bff",
  NAVY = "#1b2f80",
  CORAL = "#2a5bff",
  INK = "#0b0d12",
  MUTE = "#555c6b",
  LINE = "#e1e5ec";
const FONT = '"Pretendard Variable", Pretendard, system-ui, sans-serif';

function loadImg(src) {
  return new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src;
  });
}
function fit(ctx, text, weight, size, max) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${FONT}`;
    s -= 2;
  } while (ctx.measureText(text).width > max && s > 16);
}
function dashed(ctx, y) {
  ctx.save();
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(60, y);
  ctx.lineTo(W - 60, y);
  ctx.stroke();
  ctx.restore();
}
function cols(ctx, y, items) {
  const xs = [110, 470, 790];
  items.forEach(([label, value], i) => {
    ctx.fillStyle = MUTE;
    ctx.font = `400 30px ${FONT}`;
    ctx.fillText(label, xs[i], y);
    ctx.fillStyle = INK;
    fit(ctx, value, 800, 52, (xs[i + 1] || W - 90) - xs[i] - 20);
    ctx.fillText(value, xs[i], y + 66);
  });
}

// 워터마크: 카드 전체에 "VIRTUAL · GATDAOM"을 끊기지 않는 -30도 줄로 깐다. 사진·QR 흰 칸은 그 위에 그려져 가린다.
function watermark(ctx) {
  const unit = "VIRTUAL · GATDAOM",
    gap = 280;
  ctx.save();
  ctx.translate(W / 2, 990);
  ctx.rotate(-Math.PI / 6);
  ctx.font = `800 34px ${FONT}`;
  ctx.fillStyle = "rgba(42,91,255,.1)";
  ctx.textBaseline = "middle";
  const uw = ctx.measureText(unit).width + gap;
  for (let r = -10; r <= 10; r++) {
    for (let x = -1600 - (r % 2 ? uw / 2 : 0); x < 1600; x += uw) ctx.fillText(unit, x, r * 260);
  }
  ctx.restore();
}

export async function drawCard(info, photo) {
  // 글꼴은 글자 묶음별로 나눠 받으니(dynamic subset) 그릴 글자를 넘겨 미리 받아 둔다.
  const chars = `${Object.values(info).join(" ")} ${photo ? `${photo.artist} ${photo.license}` : ""} 여행갔다옴 모바일 탑승권 숙소 예약 확인서 사진 예약 번호 좌석 등급 체크인 체크아웃 숙박 객실 1개 이후 까지 보여 주세요 확정 가상 예약 by 보안 검색대와 탑승구에서 이 QR 코드를 gatdaom.com VIRTUAL GATDAOM 0123456789 일월화수목금토 ()/+·:박`;
  await Promise.all(
    ["400", "600", "800"].map((w) => document.fonts?.load(`${w} 40px "Pretendard Variable"`, chars).catch(() => {})),
  );
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  const BAND = info.kind === "flight" ? SEA : NAVY; // 숙소 확인서는 남색
  ctx.fillStyle = BAND;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText("여행갔다옴", 70, 115);
  ctx.font = `600 34px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(info.kind === "flight" ? "모바일 탑승권" : "숙소 예약 확인서", W - 70, 113);
  ctx.textAlign = "left";

  // 카드와 사진
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(40, 170, W - 80, 1640, 44);
  ctx.clip();
  ctx.fillStyle = "#fff";
  ctx.fillRect(40, 170, W - 80, 1640);
  watermark(ctx);
  const img = photo && (await loadImg(photo.src));
  if (img) {
    // 세로 사진은 칸보다 길어지므로 사진 칸(540px) 안으로 잘라 그린다.
    const bw = W - 80,
      bh = 540,
      r = Math.max(bw / img.width, bh / img.height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(40, 170, bw, bh);
    ctx.clip();
    ctx.drawImage(img, 40 + (bw - img.width * r) / 2, 170 + (bh - img.height * r) / 2, img.width * r, img.height * r);
    ctx.restore();
  } else {
    ctx.fillStyle = BAND;
    ctx.fillRect(40, 170, W - 80, 540);
  }
  const g = ctx.createLinearGradient(0, 400, 0, 710);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,.6)");
  ctx.fillStyle = g;
  ctx.fillRect(40, 400, W - 80, 310);
  ctx.restore();
  ctx.fillStyle = "#fff";
  if (info.kind === "flight") {
    ctx.font = `800 96px ${FONT}`;
    ctx.fillText(info.city, 100, 655);
    const w = ctx.measureText(info.city).width;
    ctx.font = `600 44px ${FONT}`;
    ctx.fillText(info.to, 100 + w + 22, 655);
  } else {
    fit(ctx, info.area, 800, 96, W - 200);
    ctx.fillText(info.area, 100, 655);
  }
  if (photo) {
    ctx.font = `400 22px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(`사진 ${photo.artist} · ${photo.license}`, W - 70, 695);
    ctx.textAlign = "left";
  }

  if (info.kind === "flight") drawFlight(ctx, info);
  else drawStay(ctx, info);

  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.font = `400 30px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(info.kind === "flight" ? "가상 탑승권 · gatdaom.com" : "가상 예약 확인서 · gatdaom.com", W / 2, 1875);
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

function drawFlight(ctx, info) {
  ctx.fillStyle = INK;
  ctx.font = `800 110px ${FONT}`;
  ctx.fillText(info.from, 100, 850);
  ctx.textAlign = "right";
  ctx.fillText(info.to, W - 100, 850);
  ctx.textAlign = "left";
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(400, 810);
  ctx.lineTo(680, 810);
  ctx.stroke();
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(700, 810);
  ctx.lineTo(672, 793);
  ctx.lineTo(672, 827);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `800 56px ${FONT}`;
  ctx.fillText(info.dep, 100, 935);
  ctx.textAlign = "right";
  ctx.fillText(info.arr + (info.arrDate !== info.date ? "+1" : ""), W - 100, 935);
  ctx.textAlign = "left";
  ctx.fillStyle = MUTE;
  ctx.font = `400 32px ${FONT}`;
  ctx.fillText(`${info.fromCity} · ${mdw(info.date)}`, 100, 990);
  ctx.textAlign = "right";
  ctx.fillText(`${info.city} · ${mdw(info.arrDate)}`, W - 100, 990);
  ctx.textAlign = "left";
  ctx.fillStyle = SEA;
  fit(ctx, `${info.carrier} · ${info.flights}`, 600, 38, W - 200);
  ctx.fillText(`${info.carrier} · ${info.flights}`, 100, 1070);
  dashed(ctx, 1120);
  cols(ctx, 1190, [
    ["예약 번호", info.code],
    ["좌석", info.seat],
    ["등급", info.cabin],
  ]);
  dashed(ctx, 1320);
  const q = qrcode(0, "M");
  q.addData(SITE_URL);
  q.make();
  const n = q.getModuleCount(),
    cell = Math.floor(380 / (n + 2)),
    size = cell * (n + 2),
    x0 = (W - size) / 2,
    y0 = 1365;
  ctx.fillStyle = "#fff";
  ctx.fillRect(x0, y0, size, size);
  ctx.fillStyle = "#000";
  for (let r = 0; r < n; r++)
    for (let k = 0; k < n; k++) if (q.isDark(r, k)) ctx.fillRect(x0 + (k + 1) * cell, y0 + (r + 1) * cell, cell, cell);
  ctx.fillStyle = MUTE;
  ctx.font = `400 30px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(BOARDING_NOTE, W / 2, y0 + size + 55);
  ctx.textAlign = "left";
}

function drawStay(ctx, info) {
  ctx.fillStyle = INK;
  fit(ctx, info.name, 800, 72, W - 200);
  ctx.fillText(info.name, 100, 830);
  ctx.fillStyle = MUTE;
  fit(ctx, info.room, 400, 36, W - 200);
  ctx.fillText(info.room, 100, 890);
  dashed(ctx, 950);
  const two = (y, items) =>
    items.forEach(([l, v, sub], i) => {
      const x = i ? 580 : 100;
      ctx.fillStyle = MUTE;
      ctx.font = `400 30px ${FONT}`;
      ctx.fillText(l, x, y);
      ctx.fillStyle = INK;
      ctx.font = `800 60px ${FONT}`;
      ctx.fillText(v, x, y + 74);
      ctx.fillStyle = MUTE;
      ctx.font = `400 30px ${FONT}`;
      ctx.fillText(sub, x, y + 122);
    });
  two(1030, [
    ["체크인", mdw(info.inDate), "15:00 이후"],
    ["체크아웃", mdw(info.outDate), "11:00까지"],
  ]);
  dashed(ctx, 1220);
  two(1300, [
    ["숙박", `${info.n}박`, `객실 ${info.rooms || 1}개`],
    ["예약 번호", info.code, "체크인할 때 보여 주세요"],
  ]);
  ctx.fillStyle = "#e8eeff";
  ctx.beginPath();
  ctx.roundRect(100, 1530, W - 200, 180, 28);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `600 34px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("예약 확정", W / 2, 1605);
  ctx.fillStyle = MUTE;
  ctx.font = `400 28px ${FONT}`;
  ctx.fillText("by 여행갔다옴", W / 2, 1655);
  ctx.textAlign = "left";
}

export const BOARDING_NOTE = "보안 검색대와 탑승구에서 이 QR 코드를 보여 주세요";
