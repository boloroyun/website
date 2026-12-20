# J&K cabinet estimate catalog — implementation and rollout
This is a quote-only storefront, not an online checkout. The uploaded Virginia Spring 2026 J&K
specification book supplies 451 item-code table entries across PDF pages 20–46, eight door styles,
dimensions, and weights where stated. Multi-option manufacturer codes retain their printed notation;
staff must confirm orientation, glass variant, finish compatibility and availability before ordering.
No price sheet was supplied. No dealer, contractor or retail amounts have been estimated or published.

## Backend boundary
- MongoDB collection `LuxCabinetCatalog`, document ID `jk`: brand/style information,
  item codes, labels, dimensions, categories, source PDF page, weights where supplied, and notes.
  The full extracted catalog JSON and any price file must remain outside the public repository; only small non-price test fixtures are committed. The live site uses the stored backend catalog, not an embedded fallback.
- MongoDB collection `LuxCabinetPrivatePrice`: one record per J&K style code and item code
  with integer USD cents for list price, dealer cost, contractor price, and retail price as provided.
  Missing prices remain absent (not zero); zero is accepted only if explicitly supplied.
- `GET /api/jk/catalog` reads only catalog fields and explicitly reconstructs a public DTO; it never
  queries the pricing collection. No public endpoint exposes private prices. The public repository
  must never contain an actual supplier price file.
- `POST /api/jk/estimate` validates the selected style/item codes against the current backend catalog
  and saves the request into the existing QuoteRequest collection before attempting email
  notifications. A failed save leaves the cart intact. Failed email notification is reported separately.
- Browser cart keys are separate for J&K and 21st Century. Contact details are not persisted
  in browser storage.

## Controlled import (operator only)
The import script defaults to **dry run** and does not connect to a database until explicitly invoked
with `--apply`. Use an isolated database first. Never use `prisma db push` for this change;
MongoDB creates these two new collections on first write. Ensure website and administration are
configured to use the same approved database before production import. Verify the database name,
backup status, and user permission to add products before any live write.

```bash
npx tsx scripts/import-jk-catalog.ts --private-catalog /secure/path/jk-catalog-private-import.json
# ONLY after approval, using the explicitly verified database name:
npx tsx scripts/import-jk-catalog.ts --private-catalog /secure/path/jk-catalog-private-import.json --apply --expect-db YOUR_DATABASE_NAME
```

For private pricing, supply a JSON array from the authorized price sheet **outside** this repository.
Each row contains `sku`, `styleCode` and one or more
`listPriceCents`, `dealerCostCents`, `contractorPriceCents`, `retailPriceCents`.
Use manufacturer-confirmed item/style combinations. No prices or credentials are logged.
Validate privately before applying:
```bash
npx tsx scripts/import-jk-catalog.ts --private-catalog /secure/path/jk-catalog-private-import.json --private-prices /secure/path/jk-prices.json
# only after verifying the price list and approving the write:
npx tsx scripts/import-jk-catalog.ts --private-catalog /secure/path/jk-catalog-private-import.json --private-prices /secure/path/jk-prices.json --apply --expect-db YOUR_DATABASE_NAME
```
Import is additive/upsert-only and does not delete or alter other brand records. Price updates
set only provided fields. A private admin pricing editor is not included in this change; the
operator import is intentionally not a public or customer-accessible endpoint.

## Rollout
Draft PR with preview deployment disabled. Run isolated build and browser tests; import the
catalog into an isolated database, smoke-test the catalog and quote endpoints without real email,
review the preview, then obtain production import/deployment approval. Once approved,
import the catalog before deploying the storefront, and verify live DB/notification behavior.
If catalog storage is unavailable, customers see a retry message and can request a general quote.
