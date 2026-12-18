#!/usr/bin/env python3
"""Import exactly three VITA cabinet door photos from publicly accessible manufacturer pages.
No dealer login, prices, database, or private account access.
"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen
import re

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "lib/cabinet-brands.ts"
DEST = ROOT / "public/images/cabinets/vita"
HEADERS = {"User-Agent":"Mozilla/5.0 (compatible; LUXDealerPhotoImporter/1.0)"}
SOURCES = {
  "emerald-gray": "https://sales.vitacabinetry.com/Upload/Post/D18D34C741BC4568B9ED3354E859DB1D/emerald-gray-door_big.jpg",
  "trillion-white": "https://sales.vitacabinetry.com/Upload/Post/5D35D529375341EA8CBAAD1AFEF1349B/trillion-white-door_middle.jpg",
}
NATURAL_PAGE = "https://www.vitacabinetry.com/doors/emerald-natural/"

def get(url):
    req = Request(url, headers=HEADERS)
    with urlopen(req, timeout=30) as res:
        return res.read(), res.headers.get("Content-Type", ""), res.geturl()

class Images(HTMLParser):
    def __init__(self):
        super().__init__(); self.matches = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "img" and "emerald natural" in a.get("alt", "").lower():
            for key in ("src","data-src","data-original"):
                if a.get(key): self.matches.append(a[key])
            if a.get("srcset"):
                self.matches.extend(part.strip().split(" ")[0] for part in a["srcset"].split(","))
        if tag == "meta" and a.get("property") == "og:image" and "natural" in a.get("content", "").lower():
            self.matches.append(a["content"])

def check_image(data, content_type):
    if len(data) < 500 or len(data) > 5000000: raise RuntimeError("Unexpected image size")
    if data[:3] == b"\\xff\\xd8\\xff": return ".jpg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP": return ".webp"
    if data[:8] == b"\\x89PNG\\r\\n\\x1a\\n": return ".png"
    raise RuntimeError("Response is not a valid JPG/WEBP/PNG image")

def main():
    page, typ, final = get(NATURAL_PAGE)
    parsed = Images(); parsed.feed(page.decode("utf8", "replace"))
    candidates = [urljoin(final, u) for u in parsed.matches]
    candidates = list(dict.fromkeys(candidates))
    if not candidates: raise RuntimeError("No image explicitly labeled Emerald Natural on official VITA page")
    photos = {}
    for slug, url in SOURCES.items():
        raw, ct, final = get(url)
        if urlparse(final).hostname not in {"sales.vitacabinetry.com","www.vitacabinetry.com","vitacabinetry.com"}:
            raise RuntimeError("Unapproved redirect host")
        ext = check_image(raw, ct); photos[slug] = (raw,ext,final)
    for url in candidates:
        if urlparse(url).hostname not in {"www.vitacabinetry.com","vitacabinetry.com","sales.vitacabinetry.com"}:
            continue
        try:
            raw, ct, final = get(url)
            if urlparse(final).hostname not in {"www.vitacabinetry.com","vitacabinetry.com","sales.vitacabinetry.com"}:
                continue
            ext = check_image(raw, ct)
            photos["emerald-natural"] = (raw,ext,final)
            break
        except Exception as exc:
            print("Skipping candidate",url,str(exc))
    if len(photos) != 3: raise RuntimeError("Unable to verify all three manufacturer photographs")
    catalog = CATALOG.read_text()
    for slug, (raw,ext,source) in photos.items():
        filename = f"{slug}{ext}"
        path = f"/images/cabinets/vita/{filename}"
        match = re.search(r"\\{ slug: '"+re.escape(slug)+r"', name: '[^']+', collection: '[^']+'(?:, officialUrl: '[^']+')? \\}", catalog)
        if not match: raise RuntimeError("Could not find expected style " + slug)
        replacement = match.group(0)[:-2] + f", image: '{path}' }}"
        catalog = catalog[:match.start()] + replacement + catalog[match.end():]
        print("Validated",slug, len(raw),"bytes from",source)
    DEST.mkdir(parents=True, exist_ok=True)
    for slug,(raw,ext,source) in photos.items():
        (DEST/f"{slug}{ext}").write_bytes(raw)
    CATALOG.write_text(catalog)
    print("Three VITA doors imported; no prices modified.")

if __name__ == "__main__":
    main()
