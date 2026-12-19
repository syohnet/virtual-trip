// E2E 공통: 정적 서버(_headers 적용)와 브라우저. 브라우저는 설치된 Chrome을 쓴다(CHROME_PATH로 바꿀 수 있음).
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

export const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
};

// Netlify _headers 형식(경로 줄 + 들여쓴 "이름: 값" 줄)을 읽는다. 경로의 *는 아무 글자나.
async function readHeaders() {
  const rules = [];
  let cur = null;
  for (const line of (await readFile(join(ROOT, "_headers"), "utf8")).split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      cur = {
        re: new RegExp(
          `^${line
            .trim()
            .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
            .replace(/\*/g, ".*")}$`,
        ),
        h: [],
      };
      rules.push(cur);
    } else if (cur) {
      const i = line.indexOf(":");
      cur.h.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
    }
  }
  return rules;
}

export async function startServer() {
  const rules = await readHeaders();
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    if (req.method === "POST") {
      res.writeHead(404);
      return res.end();
    } // 폼 전송은 테스트에서 가로챈다
    let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
    let file = join(ROOT, p);
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {}
    try {
      const body = await readFile(file);
      const h = { "Content-Type": TYPES[extname(file)] || "application/octet-stream" };
      for (const r of rules) if (r.re.test(url.pathname)) for (const [k, v] of r.h) h[k] = v;
      res.writeHead(200, h);
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("not found");
    }
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((ok) => server.close(ok)) };
}

export async function launch() {
  return chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
    args: ["--no-sandbox"],
    headless: true,
  });
}

// 휴대폰 화면 한 장. 페이지 오류와 CSP 위반은 모아 두었다가 테스트 끝에 확인한다.
export async function mobilePage(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    locale: "ko-KR",
  });
  const page = await ctx.newPage();
  page.errors = [];
  // CSP 위반(Report-Only 포함)은 브라우저 이벤트로 모은다.
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  page.on("pageerror", (e) => page.errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text()))
      page.errors.push(`csp: ${m.text()}`);
  });
  return page;
}

export const cspViolations = (page) => page.evaluate(() => window.__csp || []);
export const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("vt.v3") || "null"));
export const hash = (page) => page.evaluate(() => location.hash.slice(1) || "home");

// 예매 흐름 단계(여러 테스트 파일이 같이 쓴다).
export function flow(base) {
  async function open(page, h = "home") {
    await page.goto(`${base}/#${h}`);
    await page.waitForSelector("#app *");
  }

  // 항공편 하나 고르기: 첫 카드의 첫 등급을 펼쳐 첫 운임 선택
  async function pickFare(page, dir) {
    await page.locator(".fcard .cabin").first().click();
    await page.locator(`[data-fpick][data-fdir="${dir}"]`).first().click();
  }

  async function bookFlight(page) {
    await open(page);
    await page.click('a[href="#input"]');
    await page.click('#f-input button[type="submit"]');
    await page.waitForSelector("[data-dest]");
    await page.click('a[href="#flight"]');
    await pickFare(page, "out");
    await page.waitForSelector('[data-fpick][data-fdir="back"]', { state: "attached" }).catch(() => {});
    await pickFare(page, "back");
    await page.click('a[href="#pay"]');
    await page.check("#pay-ok");
    await page.click('[data-act="pay-flight"]');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("vt.v3"))?.booking?.flight, null, {
      timeout: 5000,
    });
  }

  async function bookStay(page) {
    await page.click('a[href="#stay"]');
    await page.locator("button.btn[data-sopen]").first().click();
    await page.locator("[data-sroom]").first().click();
    await page.click('a[href="#reserve"]');
    await page.click('a[href="#staypay"]');
    await page.check("#pay-ok");
    await page.click('[data-act="pay-stay"]');
    await page.waitForSelector(".ticket.stay", { timeout: 5000 });
  }
  return { open, pickFare, bookFlight, bookStay };
}
