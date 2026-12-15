"""
Download every image from the original kodiakislandfamilydentistry.com site into ./images
and create a transparent version of the logo (images/logo-transparent.png).

Run once from this folder:
    python3 setup_assets.py          (Windows: py setup_assets.py)

Making the logo transparent needs Pillow:
    pip install pillow
"""
import os
import sys
import urllib.request
from collections import deque

# (url, local file name)
FILES = [
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/kodiak-island-family-dentistry-logo-540w-copy-d5671909-1920w.png", "kifd-logo.png"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/IMG_4934-640w+copy-1920w.jpg", "team-group.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/GettyImages-1279836027-1920w.jpg", "braces-smile.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/IMG_4196-1920w.jpg", "office-tech.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/image002-6245a9e4-1920w.jpg", "parent-child.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/GettyImages-1271954610-1920w.jpg", "first-visit.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/GettyImages-1449540055-1920w.jpg", "baby-bottle.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/GettyImages-1157981067-1920w.jpg", "mother-comfort.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/image001-27ea8ef4-1920w.jpg", "child-ready.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/GettyImages-1407040332-8026d23d.jpg", "gallery-1.jpg"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/Orthodontics+copy-105w.png", "icon-ortho.png"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/Pedodontics+copy-105w.png", "icon-pedo.png"),
    ("https://irp.cdn-website.com/665b97d5/dms3rep/multi/opt/Emergency+Care+copy-105w.png", "icon-emergency.png"),
]

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "images")
os.makedirs(OUT, exist_ok=True)


def download():
    ok = 0
    for url, name in FILES:
        dest = os.path.join(OUT, name)
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            print("  skip  ", name)
            ok += 1
            continue
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as r, open(dest, "wb") as f:
                f.write(r.read())
            print("  saved ", name)
            ok += 1
        except Exception as e:
            print("  FAILED", name, "-", e)
    print(f"\n{ok}/{len(FILES)} images in ./images\n")


def make_logo_transparent(threshold=232):
    """Remove the white background that touches the edges of the logo.
    White areas *inside* the artwork (e.g. inside letters or a tooth icon) are kept."""
    try:
        from PIL import Image
    except ImportError:
        print("Pillow not installed - run:  pip install pillow   then run this script again.")
        return
    src = os.path.join(OUT, "kifd-logo.png")
    if not os.path.exists(src):
        print("Logo not downloaded, skipping transparency.")
        return

    img = Image.open(src).convert("RGBA")
    w, h = img.size
    px = img.load()

    def is_bg(x, y):
        r, g, b, a = px[x, y]
        return a == 0 or min(r, g, b) >= threshold

    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))

    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i] or not is_bg(x, y):
            continue
        seen[i] = 1
        r, g, b, a = px[x, y]
        px[x, y] = (r, g, b, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))

    # soften the anti-aliased edge pixels next to the removed background
    for y in range(h):
        for x in range(w):
            if seen[y * w + x]:
                continue
            r, g, b, a = px[x, y]
            m = min(r, g, b)
            if m > 190 and any(
                0 <= nx < w and 0 <= ny < h and seen[ny * w + nx]
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
            ):
                px[x, y] = (r, g, b, int(a * max(0, threshold - m) / (threshold - 190)))

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    dest = os.path.join(OUT, "logo-transparent.png")
    img.save(dest)
    print("Transparent logo saved ->", dest)


if __name__ == "__main__":
    print("Downloading images from kodiakislandfamilydentistry.com ...\n")
    download()
    make_logo_transparent()
    print("\nDone. Open index.html in your browser.")
    sys.exit(0)
