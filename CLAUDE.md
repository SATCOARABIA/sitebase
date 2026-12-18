# SiteBase (customer product)

SiteBase is the **customer product** built from the SATCO portals: workforce & operations for contractors
(staff, papers to renew, training, hiring, sites/deployment, invoices, salaries & costs).

- **Never change the SATCO portals** (satco-hub, SATCO-HR, satco-finance, satco-ops, satco-mobilisation) for SiteBase work.
- Each customer gets their own copy (own address + own database); their users sign in with their own email/password.
- One codebase for all customers: improvements go to everyone; customer-only features are switched on per customer, never a separate code copy.
- White-label: company name, logo and main colour come from Settings → Company (no customer name in code).
- Plain language for a common man: "Papers to renew", "Waiting for a site", "Send to site" — no jargon.
- Double-clicking any table row opens its edit screen.

## Code
- `src/*.jsx` React 18, bundled by `build.mjs` (esbuild) into `dist/` (Vercel: build `npm run build`, output `dist`).
- `src/store.js` = data layer. Now: sample data in the browser (demo). Later: swap for the real database here only; screens stay.
- Light theme only (`src/styles.css`), accent colour from company settings.
