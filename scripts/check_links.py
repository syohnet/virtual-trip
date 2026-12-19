#!/usr/bin/env python3
"""외부 링크 확인: 사진 출처 페이지·라이선스 주소(js/photos.js)와 HTML·JS 안의 외부 주소가 열리는지 본다.

1초에 한 번씩만 요청한다(위키미디어 예의). 2xx·3xx가 아닌 주소만 출력하고, 하나라도 있으면 종료 코드 1.
사용: python3 scripts/check_links.py [--limit N]
"""
import json, re, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = "virtual-trip-dev/0.1 (link check)"


def photo_urls():
    js = "import('./js/photos.js').then(m=>console.log(JSON.stringify(m.PHOTOS)))"
    photos = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT))
    for p in photos.values():
        for k in ("page", "licenseUrl"):
            if p.get(k): yield p[k]


def source_urls():
    files = [ROOT / "index.html", *ROOT.glob("js/*.js"), *ROOT.glob("scripts/make_share_pages.py")]
    for f in files:
        if f.name == "photos.js": continue
        for u in re.findall(r"https?://[^\s\"'`<>)\\]+", f.read_text(encoding="utf-8")):
            if "${" in u or "{" in u or "localhost" in u or "127.0.0.1" in u or "w3.org/2000/svg" in u: continue  # 코드로 만드는 주소, SVG 이름공간
            yield u.rstrip(".,;")


def check(url):
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=20) as r: return r.status
        except urllib.error.HTTPError as e:
            if method == "HEAD" and e.code in (403, 405, 501): continue  # HEAD를 안 받는 곳은 GET으로 다시
            return e.code
        except Exception as e:
            return f"error {type(e).__name__}"
    return "error"


def main():
    limit = int(sys.argv[sys.argv.index("--limit") + 1]) if "--limit" in sys.argv else None
    urls = sorted(set(photo_urls()) | set(source_urls()))[:limit]
    bad = []
    for i, u in enumerate(urls):
        s = check(u)
        if not (isinstance(s, int) and 200 <= s < 400): bad.append((s, u)); print(s, u, flush=True)
        time.sleep(1)
    print(f"checked {len(urls)} · broken {len(bad)}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
