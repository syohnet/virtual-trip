"""Download freely licensed photos from Wikimedia Commons with attribution.

Writes img/<key>.jpg (resized) and js/photos.js (credits). Re-run is idempotent:
existing images are kept unless --force. Only CC0 / Public domain / CC BY / CC BY-SA.
"""

import io
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
UA = "virtual-trip-dev/0.1 (personal hobby project)"
API = "https://commons.wikimedia.org/w/api.php"
OK_LICENSE = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)", re.I)


# key -> search text, read from js/destinations/*.js: hero:<dest id> is the destination's big photo
# (its `photo`), other keys are place names (each P(...)'s last argument).
# A value starting with "File:" is an exact Commons file chosen by hand (search picked the wrong place).
def load_photos():
    js = (
        "import('./js/data.js').then(m=>{const o={};for(const d of m.DESTINATIONS){o['hero:'+d.id]=d.photo;"
        "for(const p of d.pois)o[p.name]=p.photo;}console.log(JSON.stringify(o))})"
    )
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT))


QUERIES = load_photos()
PINNED = {k: v for k, v in QUERIES.items() if v.startswith("File:")}


def fetch(url):
    """GET with polite retry on 429/5xx (Wikimedia rate limits bursts)."""
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or attempt == 5:
                raise
            wait = int(e.headers.get("Retry-After") or 0) or 10 * (attempt + 1)
            print(f"  {e.code}, waiting {wait}s")
            time.sleep(wait)


def get(params):
    return json.loads(fetch(API + "?" + urllib.parse.urlencode({**params, "format": "json"})))


def strip(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html or "")).strip()


def info_for(page, width):
    ii = (page.get("imageinfo") or [{}])[0]
    meta = ii.get("extmetadata") or {}
    lic = strip(meta.get("LicenseShortName", {}).get("value"))
    if not OK_LICENSE.match(lic):
        return None
    return {
        "title": page["title"],
        "thumb": ii["thumburl"],
        "page": ii["descriptionurl"],
        "artist": strip(meta.get("Artist", {}).get("value"))[:120] or "Unknown",
        "license": lic,
        "licenseUrl": strip(meta.get("LicenseUrl", {}).get("value")),
    }


def pinned(title, width):
    data = get(
        {"action": "query", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": width}
    )
    page = next(iter(data["query"]["pages"].values()))
    return info_for(page, width)


def find(query, width):
    for q in (
        f"{query} incategory:Quality_images",
        f"{query} incategory:Featured_pictures_on_Wikimedia_Commons",
        query,
    ):
        data = get(
            {
                "action": "query",
                "generator": "search",
                "gsrsearch": f"filetype:bitmap {q}",
                "gsrnamespace": 6,
                "gsrlimit": 10,
                "prop": "imageinfo",
                "iiprop": "url|extmetadata|size",
                "iiurlwidth": width,
            }
        )
        pages = sorted((data.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
        for p in pages:
            ii = (p.get("imageinfo") or [{}])[0]
            meta = ii.get("extmetadata") or {}
            lic = strip(meta.get("LicenseShortName", {}).get("value"))
            if not OK_LICENSE.match(lic) or ii.get("width", 0) < ii.get("height", 1):  # landscape only
                continue
            return {
                "title": p["title"],
                "thumb": ii["thumburl"],
                "page": ii["descriptionurl"],
                "artist": strip(meta.get("Artist", {}).get("value"))[:120] or "Unknown",
                "license": lic,
                "licenseUrl": strip(meta.get("LicenseUrl", {}).get("value")),
            }
        time.sleep(0.5)
    return None


def slug(key):
    return re.sub(r"[^a-z0-9]+", "-", urllib.parse.quote(key).lower()).strip("-")[:60]


def main():
    force = "--force" in sys.argv
    out = ROOT / "img"
    out.mkdir(exist_ok=True)
    credits_path = ROOT / "js" / "photos.js"
    credits = {}
    if credits_path.exists():
        m = re.search(r"export const PHOTOS = (\{.*\});", credits_path.read_text(encoding="utf-8"), re.S)
        if m:
            credits = json.loads(m.group(1))
    for key, query in QUERIES.items():
        hero = key.startswith("hero:")
        name = ("hero-" + key[5:]) if hero else "p-" + slug(key)
        path = out / f"{name}.jpg"
        stale = key in PINNED and credits.get(key, {}).get("title") != PINNED[key]
        if path.exists() and key in credits and not force and not stale:
            continue
        width = 1600 if hero else 900
        info = pinned(PINNED[key], width) if key in PINNED else find(query, width)
        if not info:
            print("no photo:", key, query)
            continue
        im = Image.open(io.BytesIO(fetch(info["thumb"]))).convert("RGB")
        im.thumbnail((1400 if hero else 800, 1400))
        im.save(path, "JPEG", quality=78, optimize=True, progressive=True)
        credits[key] = {
            "src": f"img/{name}.jpg",
            **{k: info[k] for k in ("title", "page", "artist", "license", "licenseUrl")},
        }
        print("ok", key, "->", info["title"], info["license"])
        write(credits_path, credits)
        time.sleep(2)
    write(credits_path, credits)


def short_artist(a):
    """Commons 'Artist' fields sometimes hold a whole sentence; keep just the name."""
    a = re.sub(r"^This Photo was taken by ([^.]+)\..*$", r"\1", a)
    a = re.sub(r"^.*คอมมอนส์\s*-\s*", "", a)  # Thai "creator/uploader to Wikimedia Commons - <name>"
    a = re.sub(r"\s*\(https?://[^)]*\)", "", a)
    return a.strip()


def write(credits_path, credits):
    for c in credits.values():
        c["artist"] = short_artist(c["artist"])
    credits_path.write_text(
        "// 위키미디어 공용 사진과 출처. scripts/fetch_photos.py가 만든다.\nexport const PHOTOS = "
        + json.dumps(credits, ensure_ascii=False, indent=1)
        + ";\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
    import make_thumbs  # 작은 사본(img/s/)도 같이 만든다

    make_thumbs.main()
