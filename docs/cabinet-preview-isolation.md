# Cabinet Shop by Brand: safe preview gate

Feature branch: `feature/cabinet-brands`. Pull request: #2. **Do not merge or deploy before approval.**

## Isolation findings (read-only, December 2026)

Vercel project `website` currently has:
- A Preview-targeted `DATABASE_URL`, but its destination and permissions have not been verified.
- An `MONGODB_URI` scoped to `security/p0-hardening`, **not** this feature branch.
- A shared `MONGODB_URI` covering production and preview.
- Shared `RESEND_API_KEY`, `SMTP_*`, and `ADMIN_API_BASE` across production and preview.

Those shared settings prevent us from proving the feature preview is isolated. **Do not enable automatic deployment or create a manual preview until remediated and verified.**

## Before requesting preview deployment approval

1. Provision a separate, disposable MongoDB database with synthetic noncustomer data, a least-privilege user and explicit no-access-to-production verification. Do not reuse production credentials. Do not connect to or migrate production data.
2. Scope both `DATABASE_URL` and `MONGODB_URI` **only to this feature branch** in Vercel Preview. Confirm effective precedence with redacted names/scope, without exposing values.
3. Disable outbound quote emails, chat delivery, production administration calls, payments, and external asset uploads for preview. Prefer feature-specific nonfunctional credentials and a deny-by-default runtime switch, tested before deployment. Remove/override shared `RESEND_API_KEY`, `SMTP_*`, `ADMIN_API_BASE` for the feature preview; do not alter production credentials.
4. Verify preview endpoints use only synthetic records and cannot perform writes to production resources. Check no customer data appears in logs, HTML or API responses. Test quote submission with a mock endpoint.
5. Run `.github/workflows/cabinet-isolated-checks.yml` with all steps green, including local Puppeteer desktop/mobile interactions, legacy redirects and mocked quote POST; review results.
6. Perform a reviewed, explicit *preview-only* deployment of the exact PR commit with auto deploy still off until separately authorized.
7. Inspect deployment environment and smoke-test browser/API routes; then ask the owner to review the preview and separately authorize any production release.

## Public legacy-cabinet behavior

The branch redirects `/category/cabinets`, `/category/cabinets/*` and `/products/cabinets` to `/cabinets/brands`, removes products whose primary category slug is exactly `cabinets` from public listing/search/recommendation results, and returns 404 for those legacy product detail pages. Database products and historical quotes/orders remain unchanged. **If old cabinet records were classified under other category slugs, review and cover those before releasing.**

## No actions authorized

No production database writes/deletions, credential rotations, email sends, Vercel deployment, merge, or production release are authorized by this checklist.
