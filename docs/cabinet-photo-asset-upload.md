# LUX catalog photo upload — PR #3

A **photo-only image ZIP** was extracted from the owner-supplied 2026 catalogs:
17 21st Century door samples, 9 VITA, 8 J&K, 16 Adornus, and 10 Fabuwood Allure/Quest style-finish samples.
It is available in the associated ChatGPT conversation as
`LUX_Cabinet_Photo_Assets_2026.zip`.

The ZIP is not publicly hosted, and a GitHub pull request cannot read a ChatGPT
private sandbox link. To place these exact source-verified images in PR #3:

1. Download the photo-only ZIP from the ChatGPT response.
2. Check out `feature/cabinet-catalog-photos` locally.
3. Run `python3 scripts/install-cabinet-photo-pack.py /path/to/LUX_Cabinet_Photo_Assets_2026.zip`.
4. Review `git status` and image previews; commit only
   `lib/cabinet-brands.ts` and `public/images/cabinets/**` to this feature branch.
5. Run the cabinet unit, image-integrity, TypeScript, Next.js build, and browser
   checks. Do not merge or deploy before they pass.

The importer verifies file integrity, brand/style matching, image format,
path safety, and absence of price fields in the public catalog data.
No supplier price sheets, PDF manuals, or dealer costs are needed.

**Remaining photo gaps:** Fabuwood Value Premium, Illume, Ovela and Valencia Vanity styles, Bryce White Shaker, remaining Adornus styles and
finish-specific Alusso SOHO variants, non-catalog brands (Cabinetsall,
CNC, Craft, Ecowood, Forevermore, Golden Home, K2 Kitchen), and most Fabuwood
finish-specific photos. Their product imagery should not be guessed.

The import cannot establish legal reuse rights; verify manufacturer/dealer
permission before public release. It does not claim live stock availability.
