// 회귀 테스트: 예전에 고친 버그가 다시 생기지 않는지 확인한다. 테스트마다 위에 버그와 고친 곳을 적는다.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { SORT_CLICKS, BACK_STEPS, BACK_WAIT_MS } from "./config.mjs";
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

// 버그: 무작위 비교 sort로 섞어서 Chrome에서 같은 시드라도 순서가 바뀌었고, 고른 오는 편이 목록에서 사라졌다.
// 고침: 시드 고정 Fisher-Yates 섞기(js/flights.js).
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
  for (let k = 0; k < SORT_CLICKS; k++)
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

// 버그: 갈 수 없는 화면에서 다른 화면으로 옮길 때 기록이 남아, 확인서에서 뒤로 가기를 눌러도 확인서에 갇혔다.
// 고침: 옮길 때 history.replaceState로 기록을 남기지 않음(js/app.js의 redirect).
test("회귀: 확인서에서 뒤로 가기가 갇히지 않는다", async () => {
  const page = await mobilePage(browser);
  await bookFlight(page);
  await bookStay(page);
  const seen = [];
  for (let k = 0; k < BACK_STEPS; k++) {
    await page.goBack();
    await page.waitForTimeout(BACK_WAIT_MS);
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

// 버그: 예약이 있는데 새 여행을 시작하면 묻지 않고 예약이 지워졌다.
// 고침: 새 여행 확인 창(js/app.js의 askNewTrip).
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
