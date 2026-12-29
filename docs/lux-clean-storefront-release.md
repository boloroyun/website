# LUX 2026 clean storefront release candidate

This integrates the existing fresh-start branch and storefront redesign. It is a preview candidate, not a production cutover. The legacy production database is not reset, dropped, or overwritten.

## Customer routes

- Door finder: /cabinets/styles, by manufacturer, collection, style, finish and color.
- Brand directory: /cabinets/brands, with actual 2026 source styles.
- Stones: /countertops/supplier-catalog, by material or supplier.
- Guest estimate cart: /cabinets/estimate-cart; no customer sign-in or online cabinet prices.
- General estimate/contact: /quote and /contact.
- Legacy public shop, deals, catalog index, and cart links redirect to the corresponding current destinations; old code and records are retained for rollback.

## Catalog scope

The owner-supplied December 2026 private import package was validated offline against the current price-free public catalog validators. It contains 451 J&K, 209 VITA, 1,125 Adornus, 1,388 CNC, and 1,461 Fabuwood item codes (4,634 total). The existing 21st Century size catalog and approved photo mappings are retained. The public CNC and Fabuwood door/finish labels now reflect those validated source catalogs, with no guessed style photos. The branded Fabuwood hero remains. Brands without a verified detailed catalog retain manual estimate mode. Private source files, supplier price rows, and unpublished reference amounts must never be included in the public repository or client output.

## Release gates

1. Run the isolated website and admin framework/build/browser tests. Do not alter Vercel or database access settings to bypass a failed check.
2. Verify both Vercel projects and the exact separate production MongoDB host/database, lux_fresh_v1, using an authorized scoped connection. Verify the old cluster is distinct. Use scripts/lux-empty-check.cjs BEFORE any import or account transfer. No existing records should be deleted.
3. An authorized database operator must verify which existing admin identities actually authenticate to the private dashboard. The current admin Prisma schema contains AdminUser and AdminSession, and the private AdminUser authentication implementation reads active AdminUser records. Preserve only authorized admin identities, IDs, password hashes, active status and permissions in the new database using a secure owner-controlled procedure; do not expose credentials, hashes or session/reset tokens in logs, Git, a chat, or a catalog export. Do not transfer customers, orders, requests, products, old sessions, account reset tokens, or unrelated records. Verify the owner can sign in to the new dashboard before any public cutover. The owner reviewed the three administrator records and authorized only their personal AdminUser. No default or legacy User identities migrate. The old DB remains available for rollback.
4. Dry-run then import the owner-supplied private package into the explicitly verified fresh database through the approved private catalog workflow. Run the catalog validators and verify item counts/source, and independently confirm that every public response omits supplier pricing. Keep customer and estimate-request collections empty at initial launch.
5. Verify website and admin use the same intended new DB and the correct email delivery configuration. Test guest cart persistence and notification delivery using a staging/test recipient and synthetic records only. A saved estimate must survive an email provider failure. Do not send unsolicited actual customer messages.
6. After successful preview and owner approval, coordinate the production switch for both projects. Verify admin access, fresh catalog search, correct cart count, successful estimate receipt, public price-free responses, and no legacy data shown. Keep rollback available; no destructive database commands are part of this change.

## Initial production build gate (verified fresh cluster)

The production host is pinned to `cluster0.oq0eluj.mongodb.net`. Both projects use the already-configured production-only `LUX_FRESH_DB_PASSWORD` and do not fall back to old connection variables at build or runtime. No stored credential was changed. Preview remains staging-only and still needs owner-provided branch-scoped connection values. The old production connection settings and deployments are preserved for rollback.

After the owner-controlled personal administrator transfer (no default accounts) and all five approved private catalog imports, configure the non-secret **production-only** flags `LUX_INITIAL_LAUNCH=prepared` and `LUX_EXPECT_LEGACY_ROLE_ADMINS=0` on both projects. Initial production builds verify exactly one active personal AdminUser (the approved owner), zero legacy User records, all five imported catalog counts (4,634 entries), a populated private pricing collection, and no other populated collections. The initial build will refuse an empty or partly migrated database. No raw account or pricing records are printed. Keep both production applications offline from the target until both first builds are verified; no customer requests or admin sessions should exist yet. After owner-approved deployment and smoke tests, explicitly mark initial launch complete for subsequent normal releases; never use the complete flag to skip first-launch checks. The independent empty-target check remains a pre-transfer operation only.
