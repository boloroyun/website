# Estimate builders for every LUX cabinet manufacturer
The shared cabinet brand page provides a Build Your Cabinet Estimate button on all 13 brands.
Existing 21st Century verified SKU selection remains active without requiring database migration.
J&K uses its existing planned private specbook import and API routes; every other brand uses the
generic read-only catalog and estimate routes. Price files are never part of the public codebase.

## Customer flow
1. Select a known door style, finish where applicable, or request help choosing.
2. Browse verified manufacturer codes and sizes **when the brand catalog has been imported**.
   If the catalog is unavailable or not yet imported, enter desired dimensions in inches, a known
   product code, cabinet type, and quantity. The screen and the quote explicitly flag these as
   customer-supplied requests, not actual manufacturer SKUs or availability.
3. Review the separate per-brand cart, edit quantities or remove lines, view door photo where
   available, export CSV. Catalog and manual drafts have distinct keys so neither overwrites the other.
4. Submit contact/project information and optional drawings. New-brand estimate requests are saved
   to the existing QuoteRequest collection before attempted notification to the configured LUX
   recipient. A failed save keeps the cart; an email failure after saving is accurately reported.

## Backend and private import
Use the same MongoDB database as the website. Catalog collection LuxCabinetCatalog, document ID
is the exact registered brand slug. All customer-facing responses use explicit allowlist projection.
LuxCabinetPrivatePrice stores prices separately, keyed by brand, style, finish and SKU
(J&K retains its dedicated styleCode/SKU format). Prices are never fetched by the catalog API
or sent by the browser. A private administrator-facing pricing editor is not included yet.
Do not guess a missing price, style, code or size. Manual requests do not create catalog products.

The generic import takes a private JSON document with `brand:{slug,name,styles,collections?}`,
`items:[{sku,label,category,catalogPage,dimensions?,weightLb?,notes?}]`, `source`, and
`specifications`. Styles use `slug,name,code?,collection?,finish?,finishes?,image?`.
Use exact verified manufacturer source and approved local image paths.
Private price rows use `sku,styleSlug,finish?` and one or more integer-cent price fields:
`listPriceCents,dealerCostCents,contractorPriceCents,retailPriceCents`.

```sh
# validation only, no connection
npx tsx scripts/import-brand-catalog.ts --brand vita --private-catalog /secure/path/vita-catalog.json
# optional private pricing file (dry run)
npx tsx scripts/import-brand-catalog.ts --brand vita --private-catalog /secure/path/vita-catalog.json --private-prices /secure/path/vita-prices.json
# apply only after explicit approval, backup and verification of database name
npx tsx scripts/import-brand-catalog.ts --brand vita --private-catalog /secure/path/vita-catalog.json --private-prices /secure/path/vita-prices.json --apply --expect-db APPROVED_DATABASE
```

For J&K use the dedicated script and private 451-item extracted catalog. See jk-backend-catalog.md.
For 21st Century the generic importer can store its catalog and private prices, but the existing
customer-facing verified SKU selector remains on the current price-free source for compatibility.
Moving the 21st Century catalog source to database-only should follow verified import and testing.

## Rollout
No production database records or existing deployed site have been changed. Verify local unit tests,
full build and browser CI; use a verified isolated database and mock mail. Review preview, then obtain
approval for production catalog imports and deployment. Price sheet data is not included.

## Collection-scoped catalog rows and printed reference price imports

VITA and Adornus catalog data are prepared separately from this public repository. Where a
manufacturer repeats a code across series, a qualified internal `sku` key distinguishes the
entries. Set `manufacturerSku` to the exact printed order code, `styleSlugs` to the
verified compatible door style slugs, and `catalogSource` to the specbook name. The UI,
quote and exported list show the printed code, not the internal storage key. The server
rejects cross-collection code/style combinations.

Printed prices in manufacturer specbooks may vary by collection, finish, modifications,
discount and current dealer agreement. Store the printed reference amounts only as reference
prices by `sku, priceGroup, listPriceCents, source, catalogPage`, separate from verified
style/finish-specific cost and selling prices. The import validates the source page and
collection. Neither kind of price is exposed through the public catalog API.

```sh
npx tsx scripts/import-brand-catalog.ts --brand adornus --private-catalog /secure/path/adornus-private-catalog.json --private-reference-prices /secure/path/adornus-private-reference-prices.json
npx tsx scripts/import-brand-catalog.ts --brand vita --private-catalog /secure/path/vita-private-catalog.json --private-reference-prices /secure/path/vita-private-reference-prices.json
```

Dry-run validation is the default. Do not add the private JSON or PDF files to Git.

## Private project photo draft (cabinet estimates only)

The shared cabinet form prepares up to four photos locally as JPEG, at most 1600 pixels on
the long side and 400 KiB per image. It submits photo data only along with the customer's
estimate request (no signed public cloud upload or URL). The bounded API rejects external
photo links, strips removable JPEG metadata, and saves in the existing request document.
The entire request limit is 2.35 MB. The owner notification contains only the number of photos
and the authenticated estimate link, never image bytes or an external link.

The matching private admin draft projects out image bytes from estimate detail/list responses
and retrieves one bounded JPEG only after existing owner authentication. Existing public
legacy photo URLs are withheld from that new admin UI, not deleted. This does not modify
non-cabinet or old quote/upload endpoints.

Keep CABINET_ESTIMATES_ENABLED and CABINET_PRIVATE_PHOTOS_ENABLED disabled until the
existing database and storage capacity, abuse prevention, administrator auth, retention,
mail and delivery behavior are verified with a coordinated protected preview. The JPEG
checks validate the envelope and limits, not a complete decoder or malware scan. No new
storage service has been created; database usage may increase. No new charges authorized.
