"""작은 사진 만들기: img/*.jpg → img/s/*.jpg(가로 480px), img/m/*.jpg(가로 960px).

사이트는 원본과 이 사본들을 srcset으로 주고 화면 크기에 맞는 것을 브라우저가 고른다(js/app.js의 pic).
원본 사진이 바뀌면 다시 실행한다: python3 scripts/make_thumbs.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SIZES = {"s": (480, 74), "m": (960, 76)}


def main():
    n = 0
    for folder, (width, quality) in SIZES.items():
        out = ROOT / "img" / folder
        out.mkdir(exist_ok=True)
        for src in sorted((ROOT / "img").glob("*.jpg")):
            dst = out / src.name
            if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
                continue
            im = Image.open(src).convert("RGB")
            if im.width > width:
                im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
            im.save(dst, "JPEG", quality=quality, optimize=True, progressive=True)
            n += 1
    print(f"{n} made")


if __name__ == "__main__":
    main()
