#!/usr/bin/env python3
"""Import verified photo-only LUX manufacturer assets into the PR branch.

Usage: python3 scripts/install-cabinet-photo-pack.py path/to/LUX_Cabinet_Photo_Assets_2026.zip
This tool intentionally cannot read or modify databases, supplier prices or customer data.
"""
import hashlib
import json
import pathlib
import re
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATALOG = ROOT / "lib/cabinet-brands.ts"
PREFIX = "public/images/cabinets/"
BRANDS = {"21st-century","adornus","bryce","cabinetsall","cnc","craft",
          "ecowood-usa","fabuwood","forevermore","golden-home","jk",
          "k2-kitchen","vita"}
IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp"}


def main(archive_path: str):
    archive = pathlib.Path(archive_path)
    if not archive.is_file():
        raise ValueError("Photo-only ZIP archive was not found.")
    with zipfile.ZipFile(archive) as z:
        manifest = json.loads(z.read("asset-manifest.json"))
        if not isinstance(manifest, list) or not manifest:
            raise ValueError("Missing catalog photo provenance.")
        files = []
        mapping = {}
        for item in manifest:
            brand, slug, public, digest = (item.get(k) for k in
                                           ["brand", "slug", "public_path", "sha256"])
            if brand not in BRANDS or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug or ""):
                raise ValueError("Unrecognized catalog brand or style.")
            if not isinstance(public, str) or not public.startswith("/images/cabinets/"+brand+"/"):
                raise ValueError("Brand and asset paths must agree.")
            rel = "public" + public
            if not rel.startswith(PREFIX) or pathlib.PurePosixPath(rel).suffix.lower() not in IMAGE_TYPES:
                raise ValueError("Only manufacturer photo files are permitted.")
            if ".." in pathlib.PurePosixPath(rel).parts or rel not in z.namelist():
                raise ValueError("Asset missing or path traversal detected.")
            contents = z.read(rel)
            if len(contents) < 100 or len(contents) > 5_000_000:
                raise ValueError("Invalid asset size.")
            if hashlib.sha256(contents).hexdigest() != digest:
                raise ValueError("Image digest mismatch: " + rel)
            png = contents.startswith(b"\x89PNG\r\n\x1a\n")
            jpg = contents.startswith(b"\xff\xd8\xff")
            webp = contents[:4] == b"RIFF" and contents[8:12] == b"WEBP"
            if not (png or jpg or webp):
                raise ValueError("Not a valid image file: " + rel)
            if (brand,slug) in mapping:
                raise ValueError("Duplicate style in manifest.")
            mapping[(brand,slug)] = public
            files.append((rel,contents))
    source = CATALOG.read_text()
    rows = []
    current_brand = None
    matched = set()
    image_prop = re.compile(r", image: '[^']*'")
    for line in source.splitlines(keepends=True):
        found = re.search(r"\{\s*slug:\s*'([^']+)'",line)
        if found and found.group(1) in BRANDS and "styles:" in line:
            current_brand = found.group(1)
            # Use an exact catalog door photo as the hero only if the brand
            # has no existing verified hero photo. This avoids unrelated imagery.
            first_style = next((url for (brand, style), url in mapping.items()
                                if brand == current_brand), None)
            if first_style and not image_prop.search(line):
                line = line.replace(", styles:", ", image: '" + first_style + "', styles:", 1)
        elif found and current_brand:
            key = (current_brand,found.group(1))
            if key in mapping:
                if " }," not in line:
                    raise ValueError("Style format changed for " + str(key))
                line = image_prop.sub("",line)
                line = line.replace(" },", ", image: '"+mapping[key]+"' },",1)
                matched.add(key)
        rows.append(line)
    unmatched = [key for key in mapping if key not in matched]
    if unmatched:
        raise ValueError("Catalog style mapping missing: "+repr(unmatched))
    # Validate before changing anything.
    new_source = "".join(rows)
    for keyword in ["dealerCost:", "retailPrice:", "wholesalePrice:", "listPrice:"]:
        if keyword in new_source:
            raise ValueError("Forbidden price property in public cabinet data.")
    for rel, contents in files:
        target = ROOT / rel
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(contents)
    CATALOG.write_text(new_source)
    print("Installed and mapped",len(matched),"catalog-verified door photos.")
    print("Files are on this branch only; no website deployment or database changes.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python3 scripts/install-cabinet-photo-pack.py <photo-only-zip>")
    main(sys.argv[1])
