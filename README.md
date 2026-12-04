# ASMI-Cameroun institutional platform

A bilingual institutional website and restricted publishing workspace for **African Safe Migration Initiative – Cameroun**. Version 2.1 preserves ASMI's supplied logo, official photography, legal documents, public news, contact channels, legacy routes and labelled contribution aggregate without inventing programmes, results, partnerships, research or payment facilities.

## Delivered capabilities

- English/French routes under `/en/...` and `/fr/...`, with linked dynamic news, programme and resource translations.
- Institutional, programme, Data Sentinel, research, dashboard, resource, news, event, engagement, contact, verification, legal and policy pages.
- MySQL content/submission persistence through Drizzle ORM; three reviewed migrations and a populated-database-safe institutional seed.
- Provider-selectable Kimi OAuth or ASMI-controlled OIDC, with HTTP-only cookies, a 12-hour application session policy, revocation, staff deactivation and granular server-enforced roles.
- Draft → internal review → independent approval → publication, plus executive control for high-risk institutional content.
- Structured homepage/page sections and editable settings for contact, footer, navigation, social links, featured content and default SEO text.
- Restricted contact, protection-guidance, volunteer, partnership, subscriber and pledge queues.
- Durable notification records with SMTP, Resend, mock/disabled transports, deduplication, bounded retries and minimal protection-alert content.
- Finance-only pledge reconciliation; pledges never enter confirmed totals automatically.
- Provider-selectable protected Kimi or private S3-compatible storage, with file-signature checks, provenance/consent metadata, independent approval and stable public media paths.
- Reviewed aggregate datasets with source/methodology, approved-category filtering, safe CSV export and server-side suppression of positive cells below five.
- Route-specific server-rendered public HTML, metadata, Open Graph, canonical/hreflang, NGO/Article structured data, real 404s, sitemap, robots and 47 seeded permanent redirects covering the required 43.
- Responsive official imagery, local fonts, keyboard navigation, visible focus, reduced motion, lazy route chunks and a production service worker.
- Complete Netlify Functions packaging, scheduled notification retries and direct-to-S3 staff uploads, while retaining the continuous Node/Kimi runtime.

No card or mobile-money checkout is enabled. Public forms do not request survivor narratives, identity documents, medical/immigration records or protected locations.

## Architecture

React 19, TypeScript, Vite, Tailwind CSS, React Router, Hono, tRPC, Zod, SuperJSON, Drizzle ORM and MySQL. `AUTH_PROVIDER=kimi|oidc` selects staff identity; `MEDIA_STORAGE=kimi|s3` selects protected media. The same application sessions, user records, RBAC, workflow and audit policy apply in both authentication modes.

For Netlify, a stable catch-all function calls the same Hono application with `preferStatic: true`; a separate scheduled function processes notification retries. Static assets go to `dist/public`, while `netlify/functions-dist` contains the bundled application and scheduled functions. See `NETLIFY_DEPLOYMENT.md` for the evaluated Functions-versus-Server decision, database/storage choices, costs, ownership and hosted release gates.

## Fresh staging verification

```bash
npm ci --include=dev
cp .env.example .env # supply authorised runtime values and an empty test DATABASE_URL
npm run db:migrate
npx tsx db/seed.ts
npm run check
npm run lint
npm test
npm run build
npm start
```

The continuous production server listens on port 3000, serves `dist/public` and runs from `dist/boot.js`. Do not expose the Vite development server as production infrastructure. The post-build asset copier verifies all 50 preserved public files.

For the Netlify artifact:

```bash
npm run build:netlify
```

This builds `dist/public`, embeds the browser shell in the Node 22 function bundle and emits `netlify/functions-dist/site.js` plus `notifications.js`. Never deploy only `dist/public`: doing so would omit the database-driven application, staff workspace, forms and dynamic HTML.

The complete final suite contains **39 tests across 11 files**. Integration tests require an authorised migrated test database; the real Kimi object-lifecycle test additionally requires its platform storage provisioning. The OIDC test uses a local real-RS256 provider, and the S3 adapter test uses a local compatible service. Neither substitutes for a hosted provider test. Email mock tests do not prove external delivery; real provider credentials are neither included nor invented.

## Project structure

```text
api/                         Hono server, tRPC routers, security, sessions, notifications
api/app.ts                   Import-safe application factory
api/auth/                    ASMI-controlled OIDC authorization-code + PKCE flow
api/lib/render-public.ts     Route-specific public HTML and metadata
api/media-storage.ts         Provider-selectable protected object storage
api/routes/public.ts         Sitemap, robots, media and database-backed redirects
api/admin-router.ts          CMS, workflow, queues, staff access and finance controls
api/form-router.ts           Validated public submissions and unsubscribe
api/storage-router.ts        Base64/direct protected media lifecycle
contracts/                   Shared API and authentication contracts
db/schema.ts                 MySQL data model
db/seed.ts                   Verified institutional seed and legacy redirects
db/migrations/               Three SQL migrations and matching Drizzle snapshots
netlify/functions-src/       Catch-all site and scheduled notification functions
scripts/build-netlify-functions.mjs  HTML embedding and Node 22 function bundles
scripts/copy-public.mjs      Deterministic preserved-asset inventory/copy
scripts/verify-netlify-*.mjs Isolated runtime, restoration and persistence evidence
.github/workflows/verify.yml Clean-runner GitHub verification
Dockerfile                   Multi-stage continuous Node build; secrets excluded
public/assets/               Preserved logo, documents, photography and local fonts
public/sw.js                 Public-asset/navigation service worker
src/components/              Public interface, structured blocks and safety checker
src/content/                 Bilingual route definitions and editorial fallbacks
src/pages/                   Public collections, tools, login and staff workspace
```

## Operational documentation

- `NETLIFY_DEPLOYMENT.md`: selected GitHub → Netlify architecture, provisioning, OIDC, TiDB/MySQL, R2/S3, scheduled notifications, current costs, hosted verification, rollback and ownership.
- `STAGING_SETUP.md`: exact provider shortlist, ASMI account/ownership steps, secret-handling boundary and hosted acceptance checklist.
- `DEPLOYMENT.md`: runtime-independent staging, migration, content, security, recovery and cutover requirements.
- `ADMIN_GUIDE.md`: roles, sections, bilingual workflow, programmes, datasets, media, queues, notifications, finance and incidents.
- `.env.example`: secret-free Kimi/OIDC and Kimi/S3 configuration template.
- `.env.netlify.example`: secret-free Netlify OIDC/S3 template.
- Final verification and correction reports accompany the source archive.

## Verification status and limits

TypeScript, lint, both production builds, continuous-server cold start, fresh-database migration/seed, automated workflows, real Kimi protected storage, local OIDC and S3 adapter flows, built-function runtime, non-JavaScript metadata/content, redirects and responsive public pages were exercised in isolation. The full suite passed **39/39 across 11 files**; the clean-runner selection passed **38/38 across 10 files** with only the real Kimi object-provider lifecycle excluded.

The final clean Node 22 Netlify emulator run passed **47/47 redirects, 50/50 byte-identical assets, the exact logo hash, English/French pages and all five synthetic unknown-page variants**. Every missing-page variant returned HTTP 404 with `noindex,follow`; no function timeout or HTTP 500 occurred in that final run. Redirect-store degradation also passed with an intentionally unavailable database: unknown routes fail safely, last-known redirects are retained, and canonical/sitemap/robots URLs follow `PUBLIC_ORIGIN`. The earlier failing evidence is preserved separately as `netlify-full-emulation-pre-correction.json` and `netlify-node22-serve-pre-final.log`; it is not relabelled. Final production-browser captures were visually reviewed after explicitly painting lazy-loaded images: all 11 gallery photographs and all five About photographs are visible, with no broken images, horizontal overflow, console errors or warnings in the final checks.

An isolated logical backup/restoration drill restored all 23 application tables with zero count mismatches. A contact also survived a local Netlify function rebuild and separate cold processes. These are not a hosted Netlify redeployment test or provider-native snapshot restore.

No GitHub repository, hosted Netlify site, production DNS, live-domain configuration or existing production data was changed. There is no staging URL from this delivery. Hosted OIDC login, real R2/S3 lifecycle, real SMTP/Resend inbox delivery, full logged-in browser CMS demonstration, independent WCAG 2.2 AA audit and legal/consent/finance approvals remain outstanding. Production release requires an authorised ASMI decision.
