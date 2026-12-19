// 보안 헤더(_headers)가 붙고, CSP 정책 아래에서 사이트가 실제로 쓰는 외부 자원(글꼴, Umami, 카카오 SDK)이 막히지 않는지.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, launch, mobilePage, flow, cspViolations } from "./helpers.mjs";

let server, browser, bookFlight;
before(async () => { server = await startServer(); browser = await launch(); ({ bookFlight } = flow(server.url)); });
after(async () => { await browser?.close(); await server?.close(); });

test("모든 페이지에 보안 헤더", async () => {
  for (const path of ["/", "/s/rome/flight/", "/css/app.css"]) {
    const h = (await fetch(server.url + path)).headers;
    assert.equal(h.get("x-content-type-options"), "nosniff", path);
    assert.equal(h.get("x-frame-options"), "DENY", path);
    assert.equal(h.get("referrer-policy"), "strict-origin-when-cross-origin", path);
    assert.ok(h.get("permissions-policy"), path);
    assert.match(h.get("content-security-policy-report-only") || h.get("content-security-policy") || "", /default-src 'self'/, path);
  }
});

test("CSP 위반 없음: 홈, 탑승권(카카오 SDK), 공유 페이지", async () => {
  const page = await mobilePage(browser);
  const csp = [];
  page.on("console", (m) => { if (/Content Security Policy/.test(m.text())) csp.push(m.text()); });
  await bookFlight(page);
  await page.waitForSelector(".ticket");
  assert.ok(await page.locator("[data-kakao]").count(), "카카오 버튼");
  await page.waitForFunction(() => window.Kakao, null, { timeout: 10000 });
  assert.deepEqual(await cspViolations(page), []);
  await page.goto(`${server.url}/s/rome/plan/?c=A&f=B&dd=2027-02-16&b=K1&sn=H&si=2027-02-16&so=2027-02-20&snn=4&sb=H1&ds=2027-02-16&p=o.a0.s1.b`);
  await page.waitForSelector(".ticket");
  await page.waitForTimeout(1500); // 글꼴·Umami 스크립트
  assert.deepEqual(await cspViolations(page), []);
  assert.deepEqual(csp, []);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});
