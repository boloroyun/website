# LUX stone supplier catalog import

Catalog checked December 17, 2026. This draft stages **1,499 supplier/color/variant entries**, not 1,499 individual slabs: East West Marble 526, MSI Surfaces 286, Cosentino 215, Cosmos Surfaces 472. Supplier names, original catalog names, material groups, source collection URL, local supplier location and whether actual location was confirmed are included.

## Coverage and limitations

- East West Marble: official listed granite, marble, quartzite, porcelain, soapstone, Vision Quartz and Viatera Quartz collections; 526 distinct supplier/collection/material/name combinations. Local location is the published showroom, not a guarantee of stock.
- MSI: 128 Q, 40 quartzite, all 82 granite, 11 marble, 19 Stile porcelain, 4 Venetian engineered marble, 1 travertine and 1 soapstone. Regional stock still needs confirmation.
- Cosentino: all 215 colors shown in its USA combined public directory, including Silestone, Dekton, Ēclos, Sensa and Scalea. Sensa and Scalea are kept under Natural Stone pending individual geological classification. The Center address is a regional reference, not slab stock confirmation.
- Cosmos: Washington Live Inventory was scrolled to its alphabetized end: 506 visible cards, 472 slab/stone listings retained and 34 tile/sample/mosaic/wall-only or unclassified cards excluded. Supplier classifications and variant names are preserved; even a listing in local live inventory is not a promise that an individual slab remains available. Supplier's Washington-area location is Chantilly.
- 18 material categories are planned, including additional categories identified on the supplier category pages. Existing category and matching subcategory records are reused. Each of the 18 materials has at least one verified listing.
- No supplier images have been copied, hotlinked or guessed. Obtain the supplier-approved images or feed before public release. No prices, quantities, or verified current stock claims are imported. Product titles are supplier-qualified to satisfy the existing globally unique title constraint. Existing exact matching records are skipped; similarly named unknown-brand records need manual review.
- These catalog products are intended to be quote only. The product structured data omits Offer for non-fixed items, avoiding false $0/InStock markup.

## Customer-facing catalog (no database import required)

The proposed page at `/countertops/supplier-catalog` displays the same verified manifest independently of stock records. It supports material and supplier filters, case-insensitive stone-name search, pagination, supplier collection links, and quote-prefill links through the existing quote page. Desktop and mobile navigation link to the directory; legacy countertop products remain untouched. The draft does not claim these items are stocked at LUX, and no prices or copied photos are shown. A production release requires review and approval.

Photo permissions: [MSI copyright notice](https://www.msisurfaces.com/copyright-disclaimer.aspx) and [Cosmos terms](https://www.cosmossurfaces.com/terms-conditions) restrict republishing their content. Request written dealer authorization or approved photo feeds from each supplier, including East West Marble and Cosentino. Once authorized, pair each photo with the exact supplier/product variant; do not substitute a generic image.

## Safe import procedure

1. `node scripts/import-stone-suppliers.js --validate` validates and lists the catalog, with no DB connection.
2. `node scripts/test-stone-supplier-import.js` exercises validation, conflict detection and the read-only plan using a mock.
3. After secure access to the confirmed target database is available, run `node scripts/import-stone-suppliers.js --plan` with the environment's securely configured DATABASE_URL; review the counts and category conflicts before applying.
4. Only following owner approval and a verified backup, run `node scripts/import-stone-suppliers.js --apply --confirm-countertops-import` against the authorized target. It creates missing records only; never updates, deletes, overwrites existing prices or copies images. It uses the existing Prisma Product/Category/SubCategory/ProductSubCategory models; each product and subcategory link is atomic.
5. Check the admin catalog and public material pages, gallery visual assets, search, quote flow, mobile, and price visibility before publishing.

No production DB operation has been performed; Atlas MCP access was disabled for the linked organization and no access controls were bypassed.
