# LUX stone supplier catalog import

Catalog checked December 17, 2026. This draft stages **1,013 supplier/color/variant entries**, not 1,013 individual slabs: East West Marble 526, MSI Surfaces 252, Cosentino 215, Cosmos Surfaces 20. Supplier names, original catalog names, material groups, source collection URL, local supplier location and whether actual location was confirmed are included.

## Coverage and limitations

- East West Marble: official listed granite, marble, quartzite, porcelain, soapstone, Vision Quartz and Viatera Quartz collections; 526 distinct supplier/collection/material/name combinations. Local location is the published showroom, not a guarantee of stock.
- MSI: 128 Q, 40 quartzite, 48 of 82 granite, 11 marble, 19 Stile porcelain, 4 Venetian engineered marble, 1 travertine and 1 soapstone. Remaining granite and regional stock need further verification.
- Cosentino: all 215 colors shown in its USA combined public directory, including Silestone, Dekton, Ēclos, Sensa and Scalea. Sensa and Scalea are kept under Natural Stone pending individual geological classification. The Center address is a regional reference, not slab stock confirmation.
- Cosmos: first 20 entries verified on Washington Live Inventory; further pages/categories were not exposed in the observed browser inventory listing. Supplier's Washington-area location is Chantilly.
- 14 material categories are planned, including additional categories identified on the supplier category pages. Existing category and matching subcategory records are reused. Categories without verified products yet may appear empty until subsequent import.
- No supplier images have been copied, hotlinked or guessed. Obtain the supplier-approved images or feed before public release. No prices, quantities, or verified current stock claims are imported. Product titles are supplier-qualified to satisfy the existing globally unique title constraint. Existing exact matching records are skipped; similarly named unknown-brand records need manual review.
- These catalog products are intended to be quote only. The product structured data omits Offer for non-fixed items, avoiding false $0/InStock markup.

## Safe import procedure

1. `node scripts/import-stone-suppliers.js --validate` validates and lists the catalog, with no DB connection.
2. `node scripts/test-stone-supplier-import.js` exercises validation, conflict detection and the read-only plan using a mock.
3. After secure access to the confirmed target database is available, run `node scripts/import-stone-suppliers.js --plan` with the environment's securely configured DATABASE_URL; review the counts and category conflicts before applying.
4. Only following owner approval and a verified backup, run `node scripts/import-stone-suppliers.js --apply --confirm-countertops-import` against the authorized target. It creates missing records only; never updates, deletes, overwrites existing prices or copies images. It uses the existing Prisma Product/Category/SubCategory/ProductSubCategory models; each product and subcategory link is atomic.
5. Check the admin catalog and public material pages, gallery visual assets, search, quote flow, mobile, and price visibility before publishing.

No production DB operation has been performed; Atlas MCP access was disabled for the linked organization and no access controls were bypassed.
