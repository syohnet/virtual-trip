// 공유 페이지는 링크 주소의 값을 화면에 보여 준다. 주소에 스크립트를 넣은 링크를 열어도 실행되지 않아야 한다.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, launch, mobilePage, cspViolations } from "./helpers.mjs";

let server, browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const BAD = ['<img src=x onerror="window.__xss=1">', '"><script>window.__xss=1</script>', "javascript:window.__xss=1", "'><svg onload=window.__xss=1>"];
const DATES = { dd: "2027-02-16", ad: "2027-02-16", rd: "2027-02-26", rad: "2027-02-27", i: "2027-02-16", o: "2027-02-26", si: "2027-02-16", so: "2027-02-26", ds: "2027-02-16" };
const TEXT = {
  flight: ["c", "f", "dt", "at", "s", "k", "b", "rc", "rf", "rt", "rat", "rs"],
  stay: ["n", "r", "nn", "b"],
  plan: ["c", "f", "dt", "at", "s", "k", "b", "rc", "rf", "rt", "rat", "rs", "sn", "sr", "snn", "sb"],
};

for (const kind of ["flight", "stay", "plan"]) {
  for (const [n, bad] of BAD.entries()) {
    test(`공유 페이지 ${kind}: 주소 값 ${n + 1}이 실행되지 않음`, async () => {
      const q = new URLSearchParams();
      for (const k of TEXT[kind]) q.set(k, bad);
      for (const [k, v] of Object.entries(DATES)) if (kind === "plan" || (kind === "flight" ? ["dd", "ad", "rd", "rad"] : ["i", "o"]).includes(k)) q.set(k, v);
      if (kind === "plan") { q.set("p", "o.a0x0.s1x1.b"); q.set("x", `${bad}|${bad}`); }
      const page = await mobilePage(browser);
      await page.goto(`${server.url}/s/rome/${kind}/?${q}`);
      await page.waitForSelector(".ticket");
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => window.__xss), undefined, "스크립트 실행됨");
      const injected = await page.evaluate(() => document.querySelectorAll('main img[src="x"], main script, main svg[onload], [onerror], [onload]').length);
      assert.equal(injected, 0, "주입된 요소가 있음");
      const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].filter((a) => a.href.startsWith("javascript:")).length);
      assert.equal(links, 0, "javascript: 링크");
      assert.ok((await page.locator("main").innerText()).includes("window.__xss"), "값이 글자로 보인다");
      assert.deepEqual(page.errors, []);
  assert.deepEqual(await cspViolations(page), []);
      await page.context().close();
    });
  }
}
