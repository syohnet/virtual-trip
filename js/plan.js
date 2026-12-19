// 날짜별 계획. 가고 싶은 곳을 먼저, 나머지는 여행지 명소 순서대로.
import { addDays, daysBetween } from "./geo.js";
import { matchWish } from "./recommend.js";

export function makePlan(dest, { outDate, retDate, arriveDate, arriveTime, returnDepTime, wishes = [] }) {
  const queue = [];
  const used = new Set();
  for (const w of wishes) {
    const m = matchWish(dest, w);
    if (m?.type === "poi") {
      if (!used.has(m.poi.name)) {
        queue.push({ ...m.poi, wish: true });
        used.add(m.poi.name);
      }
    } else if (!m) queue.push({ name: w, wish: true, custom: true, note: "직접 넣은 곳" });
  }
  for (const p of dest.pois) if (!used.has(p.name)) queue.push(p);

  const days = [];
  const total = daysBetween(outDate, retDate);
  for (let i = 0; i <= total; i++) {
    const date = addDays(outDate, i);
    const day = { date, items: [], kind: "stay", cap: 0 };
    if (date < arriveDate) day.kind = "flight-out";
    else if (date === retDate) day.kind = "flight-back";
    else {
      day.cap = 3;
      if (date === arriveDate) {
        day.kind = "arrive";
        day.cap = arriveTime < "12:00" ? 2 : arriveTime < "17:00" ? 1 : 0;
      }
      if (date === addDays(retDate, -1) && returnDepTime < "12:00") day.cap = Math.min(day.cap, 2);
    }
    days.push(day);
  }
  // 명소를 체류 기간 전체에 고르게 나눈다(앞에 몰리지 않게).
  // 명소가 날짜보다 적으면 쉬는 날이 끝에 몰리지 않고 사이사이에 오게 비율로 나눈다.
  const open = days.filter((d) => d.cap > 0);
  const n = open.length,
    q = queue.length;
  let carry = 0;
  for (let k = 0; k < n && queue.length; k++) {
    const want = Math.floor(((k + 1) * q) / n) - Math.floor((k * q) / n) + carry;
    const take = Math.min(open[k].cap, want);
    carry = want - take;
    open[k].items = queue.splice(0, take);
  }
  for (const d of days) delete d.cap;
  return { days, leftover: queue };
}
