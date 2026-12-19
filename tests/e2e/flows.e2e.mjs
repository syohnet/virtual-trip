// 핵심 흐름: 항공권 예매 → 숙소 예약 → 캘린더 → 일정에 장소 더하기, 그리고 예전에 고친 버그가 다시 생기지 않는지.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, launch, mobilePage, state, hash, flow, cspViolations } from "./helpers.mjs";

let server, browser, open, pickFare, bookFlight, bookStay;
before(async () => {
  server = await startServer();
  browser = await launch();
  ({ open, pickFare, bookFlight, bookStay } = flow(server.url));
});
after(async () => {
  await browser?.close();
  await server?.close();
});

test("항공권: 입력 → 추천 → 가는 편과 오는 편 → 결제 → 탑승권", async () => {
  const page = await mobilePage(browser);
  await bookFlight(page);
  await page.waitForSelector(".ticket");
  assert.equal(await hash(page), "flight");
  assert.match(await page.locator(".ticket .head").first().innerText(), /\S/);
  assert.equal((await page.locator('a[href="#stay"]').count()) > 0, true, "숙소 예매 버튼");
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});

test("숙소: 목록 → 객실 → 예약 → 결제 → 확인서(남색 띠)", async () => {
  const page = await mobilePage(browser);
  await bookFlight(page);
  await bookStay(page);
  const bg = await page.locator(".ticket.stay .head").evaluate((e) => getComputedStyle(e).backgroundColor);
  assert.equal(bg, "rgb(27, 47, 128)");
  assert.ok((await state(page)).booking.stay);
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});

test("캘린더: 날짜 고르기 → 이날 더할 곳 추가", async () => {
  const page = await mobilePage(browser);
  await bookFlight(page);
  await bookStay(page);
  await open(page, "calendar");
  await page.locator("[data-day]").nth(2).click();
  const sel = (await state(page))?.sel ?? (await page.evaluate(() => null));
  const before = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("vt.v3"));
    return s.plan.days.find((d) => d.date === s.sel)?.items.length;
  });
  await page.locator("[data-add-poi]").first().click();
  const afterN = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("vt.v3"));
    return s.plan.days.find((d) => d.date === s.sel)?.items.length;
  });
  assert.ok(sel !== undefined);
  assert.equal(afterN, before + 1);
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});

test("회귀: 정렬을 여러 번 바꿔도 고른 오는 편 운임이 남는다", async () => {
  const page = await mobilePage(browser);
  await open(page);
  await page.click('a[href="#input"]');
  await page.click('#f-input button[type="submit"]');
  await page.click('a[href="#flight"]');
  await pickFare(page, "out");
  await pickFare(page, "back");
  const picked = (await state(page)).fsel.back;
  assert.ok(picked?.id);
  await page.click('[data-fstep="back"]');
  for (let k = 0; k < 12; k++)
    await page
      .locator("[data-fsort]")
      .nth(k % 3)
      .click();
  assert.deepEqual((await state(page)).fsel.back, picked);
  assert.equal(await page.locator(".fcard.picked").count(), 1, "고른 편이 목록에 보인다");
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});

test("회귀: 확인서에서 뒤로 가기가 갇히지 않는다", async () => {
  const page = await mobilePage(browser);
  await bookFlight(page);
  await bookStay(page);
  const seen = [];
  for (let k = 0; k < 4; k++) {
    await page.goBack();
    await page.waitForTimeout(150);
    seen.push(await hash(page));
  }
  assert.ok(
    seen.some((h) => h !== "stay"),
    `뒤로 가기 기록: ${seen.join(" ← ")}`,
  );
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});

test("회귀: 예약이 있으면 새 여행 확인 창, '내 여행 유지'면 예약이 남는다", async () => {
  const page = await mobilePage(browser);
  await bookFlight(page);
  await open(page, "home");
  await page.locator("[data-start]").first().click();
  await page.waitForSelector("dialog.ask[open]");
  assert.match(await page.locator("dialog.ask h3").innerText(), /새 여행/);
  await page.click('dialog.ask button[value="0"]');
  assert.ok((await state(page)).booking?.flight, "예약 유지");
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});

test("기능 제안: 숨은 폼이 있고, 보내기는 form-name=suggest로 POST", async () => {
  const page = await mobilePage(browser);
  await open(page, "suggest");
  const form = await page.locator('form[name="suggest"]').evaluate((f) => ({
    netlify: f.hasAttribute("data-netlify"),
    honeypot: f.getAttribute("netlify-honeypot"),
    bot: !!f.querySelector('[name="bot-field"]'),
  }));
  assert.deepEqual(form, { netlify: true, honeypot: "bot-field", bot: true });
  let posted = null;
  await page.route("**/", (r) => {
    if (r.request().method() === "POST") {
      posted = new URLSearchParams(r.request().postData());
      return r.fulfill({ status: 200, body: "" });
    }
    return r.continue();
  });
  await page.fill("#sg-text", "테스트 제안");
  await page.click("#sg-send");
  await page.waitForSelector("text=제안 접수 완료");
  assert.equal(posted.get("form-name"), "suggest");
  assert.equal(posted.get("message"), "테스트 제안");
  assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
  await page.context().close();
});
