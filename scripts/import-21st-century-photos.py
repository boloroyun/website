#!/usr/bin/env python3
"""Download owner-approved 21st Century door photos into this isolated branch.
Only downloads known manufacturer image URLs; never touches dealer prices or databases.
"""
import pathlib, re, urllib.request, urllib.parse, tempfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
CATALOG=ROOT/"lib/cabinet-brands.ts"
DEST=ROOT/"public/images/cabinets/21st-century"
EXPECTED={"avalon","wild-wood","aspen","sedona","gray-stone","dove-white-shaker",
"charlton","perla","glacier","sterling","kingston","nova","white-stone","vista","barley","willow","sierra"}
def main():
    text=CATALOG.read_text()
    start=text.index("{ slug: '21st-century'")
    end=text.index("  // Catalog-sourced",start)
    section=text[start:end]
    photo_rows={}
    for slug in EXPECTED:
        match=re.search(r"\{ slug: '"+re.escape(slug)+r"', name: '[^']+', code: '[^']+', image: '([^']+)' \}",section)
        if not match: raise RuntimeError("Missing catalog image mapping: "+slug)
        photo_rows[slug]=match.group(1)
    if photo_rows["white-stone"]!="/images/cabinets/21st-century/white-stone.webp":
        raise RuntimeError("White Stone must use exact dealer-supplied catalog photograph")
    white=DEST/"white-stone.webp"
    if not white.is_file() or not white.read_bytes().startswith(b"RIFF"):
        raise RuntimeError("Missing locally verified White Stone image")
    images={}
    for slug,src in photo_rows.items():
        if slug=="white-stone": continue
        url=urllib.parse.urlsplit(src)
        if url.scheme!="https" or url.hostname!="21stcenturycd.com" or not url.path.startswith("/wp-content/uploads/"):
            raise RuntimeError("Unapproved source "+src)
        req=urllib.request.Request(src,headers={"User-Agent":"Mozilla/5.0 LUX-Dealer-Photo-Importer"})
        with urllib.request.urlopen(req,timeout=40) as response:
            resolved=urllib.parse.urlsplit(response.geturl())
            if resolved.hostname!="21stcenturycd.com": raise RuntimeError("Unexpected redirect: "+src)
            data=response.read(5_000_001)
        if not 300<len(data)<5_000_000: raise RuntimeError("Invalid size "+slug)
        ext=".jpg" if data[:3]==bytes.fromhex("ffd8ff") else ".webp" if data[:4]==b"RIFF" and data[8:12]==b"WEBP" else None
        if ext is None: raise RuntimeError("Not a valid JPEG or WebP "+slug)
        images[slug]=(data,ext)
        print("VERIFIED",slug,len(data),src)
    # Reject incomplete imports, then write assets and replace only public photo paths.
    if len(images)!=16: raise RuntimeError("Expected sixteen manufacturer-hosted images")
    for slug,(data,ext) in images.items():
        section=section.replace(photo_rows[slug],"/images/cabinets/21st-century/"+slug+ext,1)
    if "price:" in section.lower() or "cost:" in section.lower(): raise RuntimeError("Public prices detected")
    DEST.mkdir(parents=True,exist_ok=True)
    for slug,(data,ext) in images.items():
        (DEST/(slug+ext)).write_bytes(data)
    CATALOG.write_text(text[:start]+section+text[end:])
    print("Installed all 17 style images including catalog-sourced White Stone; zero prices.")
if __name__=="__main__":main()
