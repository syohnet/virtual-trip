"""공유 링크용 페이지와 미리보기 이미지를 만든다.

s/<여행지>/flight/index.html, s/<여행지>/stay/index.html 과 img/og/<여행지>-<종류>.jpg.
카카오톡·X 같은 메신저는 링크를 붙이면 페이지 <head>의 오픈 그래프 태그(og:title, og:description,
og:image)를 읽어 카드로 보여 준다. 그 서버들은 자바스크립트를 실행하지 않으니 태그를 HTML에 직접 적는다.
예약 내용(편명·날짜 등)은 링크의 ?뒤에 담기고 js/sharepage.js가 화면에 그린다.

사진은 위키미디어 공용 사진(js/photos.js)이고 이미지 안에 출처를 적는다.
여행지·사진이 바뀌면 다시 실행한다: python3 scripts/make_share_pages.py
"""

import json
import re
import subprocess
from html import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.gatdaom.com/"
# 사이트와 같은 Pretendard(SIL OFL, scripts/fonts/LICENSE.txt).
FONT_B = str(Path(__file__).resolve().parent / "fonts/Pretendard-Bold.otf")
FONT_R = str(Path(__file__).resolve().parent / "fonts/Pretendard-Regular.otf")
SEA = (14, 90, 122)
# 미리보기 이미지를 바꾸면 올린다. 메신저가 같은 주소의 이미지를 기억해 두기 때문(js/kakao.js도 같이).
OG_VERSION = 8


def dests():
    js = "import('./js/data.js').then(m=>console.log(JSON.stringify(m.DESTINATIONS.map(d=>({id:d.id,name:d.name,city:d.airport.city,code:d.airport.code})))))"
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT))


def photos():
    t = (ROOT / "js/photos.js").read_text()
    return json.loads(re.search(r"export const PHOTOS = (\{.*\});", t, re.S).group(1))


def texts(d, kind):
    if kind == "flight":
        return (
            f"{d['city']}행 항공권",
            f"인천 ICN → {d['city']} {d['code']} · 가상 모바일 탑승권",
            f"{d['city']}행 항공권 | 여행갔다옴",
            f"인천 → {d['city']} 가상 모바일 탑승권",
        )
    if kind == "plan":
        return (
            f"{d['name']} 여행 일정",
            "항공권 · 숙소 · 날짜별 일정",
            f"{d['name']} 여행 일정 | 여행갔다옴",
            "날짜별 가상 여행 일정",
        )
    return (
        f"{d['name']} 숙소 예약",
        "예약 확정 · 가상 숙소 예약 확인서",
        f"{d['name']} 숙소 예약 확인서 | 여행갔다옴",
        "가상 숙소 예약 확인서",
    )


def font(path, size):
    return ImageFont.truetype(path, size)


def og_image(d, kind, photo, out):
    W, H = 1200, 630
    im = Image.open(ROOT / photo["src"]).convert("RGB")
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
    shade = Image.new("L", (W, H))
    sd = ImageDraw.Draw(shade)
    for y in range(H):
        sd.line([(0, y), (W, y)], fill=int(max(40 + 150 * max(0, (y - 180) / (H - 180)), 130 * max(0, 1 - y / 190))))
    im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, shade)
    dr = ImageDraw.Draw(im)
    title, sub, _, _ = texts(d, kind)
    label = {"flight": "모바일 탑승권", "stay": "예약 확인서", "plan": "여행 일정"}[kind]
    dr.text((58, 64), label, font=font(FONT_B, 40), fill="white", anchor="lt")
    size = 84
    while dr.textlength(title, font=font(FONT_B, size)) > W - 112 and size > 40:
        size -= 4
    dr.text((56, 470), title, font=font(FONT_B, size), fill="white", anchor="ls")
    dr.text((60, 535), sub, font=font(FONT_R, 36), fill=(255, 241, 232), anchor="ls")
    dr.text(
        (W - 40, H - 22),
        f"사진 {photo['artist']} · {photo['license']}",
        font=font(FONT_R, 20),
        fill=(230, 230, 230),
        anchor="rs",
    )
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, quality=86, optimize=True, progressive=True)


PAGE = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="여행갔다옴">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{image}">
<link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/css/app.css">
<!-- 방문 기록(Umami). 주소 뒤 예약 내용(?…)은 보내지 않는다. -->
<script defer src="https://cloud.umami.is/script.js" data-website-id="17942253-0b04-4e5d-8784-b34d272b9f01" data-domains="www.gatdaom.com" data-exclude-search="true" data-exclude-hash="true"></script>
</head>
<body>
<header class="top solid"><a class="brand" href="/"><svg class="mark" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><rect width="20" height="20" fill="#2a5bff"/><g fill="#fff"><rect x="9" y="1" width="2" height="1"/><rect x="8" y="2" width="4" height="1"/><rect x="8" y="3" width="4" height="1"/><rect x="8" y="4" width="4" height="1"/><rect x="8" y="5" width="4" height="1"/><rect x="7" y="6" width="6" height="1"/><rect x="5" y="7" width="10" height="1"/><rect x="3" y="8" width="14" height="1"/><rect x="2" y="9" width="16" height="1"/><rect x="2" y="10" width="2" height="1"/><rect x="8" y="10" width="4" height="1"/><rect x="16" y="10" width="2" height="1"/><rect x="8" y="11" width="4" height="1"/><rect x="8" y="12" width="4" height="1"/><rect x="8" y="13" width="4" height="1"/><rect x="8" y="14" width="4" height="1"/><rect x="8" y="15" width="4" height="1"/><rect x="6" y="16" width="8" height="1"/><rect x="5" y="17" width="10" height="1"/><rect x="5" y="18" width="2" height="1"/><rect x="9" y="18" width="2" height="1"/><rect x="13" y="18" width="2" height="1"/></g></svg>여행갔다옴</a></header>
<main id="app" data-dest="{id}" data-kind="{kind}"><p class="loading">불러오는 중…</p></main>
<footer class="foot">
  <p>모든 항공편·숙소·가격은 가상 데이터 · 실제 결제·예약 없음</p>
  <p><a href="/#credits">사진 출처</a></p>
</footer>
<script type="module" src="/js/sharepage.js"></script>
</body>
</html>
"""


def site_image(photo, out):
    """첫 화면 링크용 미리보기."""
    W, H = 1200, 630
    im = Image.open(ROOT / photo["src"]).convert("RGB")
    r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
    shade = Image.new("L", (W, H))
    sd = ImageDraw.Draw(shade)
    for y in range(H):
        sd.line([(0, y), (W, y)], fill=int(40 + 150 * max(0, (y - 180) / (H - 180))))
    im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, shade)
    dr = ImageDraw.Draw(im)
    dr.text((56, 470), "여행갔다옴", font=font(FONT_B, 96), fill="white", anchor="ls")
    dr.text(
        (60, 535),
        "여행지 고르기부터 항공권·숙소 예매까지, 가상 여행",
        font=font(FONT_R, 36),
        fill=(255, 241, 232),
        anchor="ls",
    )
    dr.text(
        (W - 40, H - 22),
        f"사진 {photo['artist']} · {photo['license']}",
        font=font(FONT_R, 20),
        fill=(230, 230, 230),
        anchor="rs",
    )
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, quality=86, optimize=True, progressive=True)


def main():
    ph = photos()
    site_image(ph["hero:sydney"], ROOT / "img/og/site.jpg")
    for d in dests():
        photo = ph[f"hero:{d['id']}"]
        for kind in ("flight", "stay", "plan"):
            title, sub, page_title, desc = texts(d, kind)
            img = ROOT / f"img/og/{d['id']}-{kind}.jpg"
            og_image(d, kind, photo, img)
            page = ROOT / f"s/{d['id']}/{kind}/index.html"
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_text(
                PAGE.format(
                    title=escape(page_title),
                    desc=escape(desc),
                    url=f"{SITE}s/{d['id']}/{kind}/",
                    image=f"{SITE}img/og/{d['id']}-{kind}.jpg?v={OG_VERSION}",
                    alt=escape(f"{title} — {sub}"),
                    id=d["id"],
                    kind=kind,
                )
            )
            print("ok", page.relative_to(ROOT), img.relative_to(ROOT))


if __name__ == "__main__":
    main()
