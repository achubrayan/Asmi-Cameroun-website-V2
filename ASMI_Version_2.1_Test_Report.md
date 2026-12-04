# ASMI-Cameroun Version 2.1 — final test and Netlify readiness report

## Result summary

Execution dates: **3–4 December 2026**. Environment: isolated non-production MySQL-compatible databases, platform-protected test object storage, local OIDC and S3-compatible test providers, mock/disabled email transports, continuous production bundles and locally built Netlify Functions. No GitHub repository, hosted Netlify site, production database, DNS, live domain or hosting configuration was created or changed.

| Area | Actual result |
| --- | --- |
| TypeScript project check | PASS — `npm run check` |
| Source lint | PASS — `npm run lint`; generated Netlify/emulator output excluded |
| Continuous production build | PASS — `npm run build` |
| Netlify application build | PASS — `npm run build:netlify`; browser assets plus two bundled functions |
| Full automated suite | PASS — **39/39 tests in 11 files; 0 failed** |
| Clean GitHub-runner selection | PASS — **38/38 tests in 10 files; 0 failed** |
| Clean-runner exclusion | Only `api/storage.test.ts`; it requires real Kimi object-provider credentials. OIDC and local S3 adapter tests still run |
| Preserved public files | PASS — 50/50 copied and size-verified; 50/50 returned HTTP 200 in local emulation |
| Fresh database | PASS — new empty database, three migrations, 23 application tables, complete institutional seed |
| Populated-database seed safety | PASS — retry refused; 38 pages remained unchanged |
| Continuous production cold start | PASS — English/French homepage, public About API and real unknown-page 404 |
| Built Netlify function runtime | PASS — English/French SSR, French About, 404/`noindex`, redirect, public API, anonymous admin denial, contact persistence/read-back and scheduled retry |
| Local emulator redirects/assets | PASS — **47/47 redirects and 50/50 assets**, with exact supplied logo hash |
| Full local emulator aggregate | **PASS** — final clean Node 22 run: all pages, five 404/`noindex,follow` variants, 47 redirects, 50 assets and exact logo; no timeout or HTTP 500 |
| Redirect-store degraded routing | PASS — unavailable redirect store produces bounded safe 404 behaviour, staging-safe canonical and robots URLs; earlier failure evidence retained separately |
| Logical backup/restoration | PASS — all 23 application tables restored into an isolated empty database with zero count mismatches |
| Local rebuild/cold-process persistence | PASS — a contact survived function rebuild and separate cold processes; hosted redeployment was not tested |
| Production dependency audit | PASS — 0 known advisories across 220 production dependencies |
| Development-inclusive audit | Documented residual tooling risk — 0 critical/high; **7 moderate** findings; 717 total audited dependencies |
| Production-browser responsive review | PASS — desktop/tablet/mobile homepage, About, gallery and login; no broken images, overflow, console errors or warnings in final checks |
| Hosted Netlify/GitHub deployment | NOT PERFORMED — no staging URL exists |

## Fresh-database evidence

The release check created a new empty non-production database, ran `npm run db:migrate`, then `npx tsx db/seed.ts`. It verified:

- 23 application tables plus Drizzle’s migration journal;
- three applied migration records;
- 38 pages and three homepage sections;
- four programmes, four news articles and six resources;
- two events, six team profiles and three public policies;
- 47 redirects, two collaboration records and two settings;
- one confirmed migrated aggregate of 107,000 FCFA, explicitly labelled for authorised reconciliation;
- three programmes under development and one proposed/seeking funding;
- expected refusal when seed was retried against the populated database.

The latest continuous `dist/boot.js` was started against that database. English and French homepages returned HTTP 200 with localized institutional content; the published About page was retrieved through the real public tRPC API. An unknown page returned a real HTTP 404.

## Automated tests — every final test

| File | Test | Actual result |
| --- | --- | --- |
| api/media-storage.test.ts | S3 adapter signs a direct upload, verifies stored metadata/signature bytes, reads and deletes the object | PASS |
| api/media-storage.test.ts | S3 adapter keeps protected object keys unique and strips unsafe filename characters | PASS |
| api/oidc-integration.test.ts | OIDC login uses discovery, PKCE, state, nonce and verified email to create an auditable staff session | PASS |
| api/oidc-integration.test.ts | OIDC login rejects a callback without its signed, unexpired transaction cookie | PASS |
| api/platform.test.ts | Public forms reject cross-origin requests, invalid consent and honeypot submissions | PASS |
| api/platform.test.ts | Contact and privacy-conscious protection requests persist without a case narrative | PASS |
| api/platform.test.ts | Volunteer and partnership requests persist in their respective queues | PASS |
| api/platform.test.ts | Newsletter unsubscribe tokens are hashed and unsubscribe is idempotent | PASS |
| api/platform.test.ts | Staff administration is denied to an authenticated user without an assigned role | PASS |
| api/platform.test.ts | High-risk pages require independent approval and super-admin publication | PASS |
| api/platform.test.ts | A pledge stays out of confirmed totals until authorised reconciliation | PASS |
| api/platform.test.ts | Public routing resolves a seeded active legacy redirect | PASS |
| api/platform.test.ts | Public routing finds the equivalent published article in the other language | PASS |
| api/public-safety.test.ts | Positive small groups are suppressed before any public chart or export | PASS |
| api/public-safety.test.ts | Only local language routes and approved local media paths are accepted | PASS |
| api/redirect-resilience.test.ts | Last-known-good legacy redirects remain available during a temporary redirect-store outage | PASS |
| api/redirect-resilience.test.ts | An initial redirect-store outage returns a bounded cache miss and only one loader attempt during the negative-cache window | PASS |
| api/security.test.ts | Request security accepts matching origins and rejects missing, malformed and cross-origin requests | PASS |
| api/security.test.ts | Fixed-window limits apply independently for each scope and address | PASS |
| api/session-policy.test.ts | A current session is accepted after Kimi signature verification | PASS |
| api/session-policy.test.ts | Missing, malformed, expired and future-issued sessions are rejected | PASS |
| api/session-policy.test.ts | Deactivated users and sessions issued at or before revocation are rejected | PASS |
| api/storage.test.ts | Real protected Kimi object is uploaded, independently listed, approved, rendered and deleted | PASS |
| api/v21-platform.test.ts | Homepage sections can be edited, reordered and published without exposing a draft | PASS |
| api/v21-platform.test.ts | A bilingual article publishes through independent review | PASS |
| api/v21-platform.test.ts | Programme background, objectives and activities remain distinct | PASS |
| api/v21-platform.test.ts | A global setting draft stays private until independent executive publication | PASS |
| api/v21-platform.test.ts | Approved aggregates publish while unsafe small cells remain suppressed | PASS |
| api/v21-platform.test.ts | Restricted form review and audit attribution are recorded | PASS |
| api/v21-platform.test.ts | Minimal mock notifications record transport acceptance honestly | PASS |
| api/v21-platform.test.ts | A retryable failure is recorded when no transport is configured | PASS |
| api/v21-platform.test.ts | Role changes revoke sessions and staff deactivation is supported | PASS |
| src/components/WarningGuide.test.ts | Warning guide distinguishes a uniformly safe response from unverified employer identity | PASS |
| src/components/WarningGuide.test.ts | Payment, pressure, document control and unsafe disclosures score as high concern | PASS |
| src/components/WarningGuide.test.ts | Uncertainty is treated as a reason to pause, not proof | PASS |
| src/components/WarningGuide.test.ts | All questions remain browser-local and require no personal identifier | PASS |
| src/content/site.test.ts | Bilingual routes map equivalent static institutional pages | PASS |
| src/content/site.test.ts | Bilingual routes preserve public utility destinations | PASS |
| src/content/site.test.ts | A safe listing fallback is used until a dynamic translation is resolved | PASS |

## Production HTTP, metadata and Netlify runtime checks

| Check | Actual result |
| --- | --- |
| English homepage cold-start HTML | PASS — HTTP 200 |
| French homepage localized HTML | PASS — HTTP 200 |
| French About server HTML | PASS — HTTP 200; `/fr/a-propos` |
| Article canonical, hreflang, Open Graph and Article JSON-LD | PASS — HTTP 200; `/en/news/cphia-2026-addis-ababa` |
| Unknown route through continuous server | PASS — HTTP 404 with `noindex,follow` |
| Unknown route through actual built Netlify function | PASS — HTTP 404 with `noindex` |
| `/sitemap.xml`, `/robots.txt` and `/sw.js` | PASS — HTTP 200 |
| All active seeded legacy redirects | PASS — 47 checked; 0 failures |
| All preserved public assets over HTTP | PASS — 50 checked; 0 failures |
| Built-function public About tRPC query | PASS — HTTP 200 and published page returned |
| Built-function anonymous admin query | PASS — HTTP 401 |
| Built-function contact mutation and database read-back | PASS — persisted, then test rows removed |
| Built scheduled notification function | PASS — HTTP 200; no external delivery claimed |

The article check covered canonical URL, English/French/`x-default` alternates, Open Graph title and Article JSON-LD. French homepage and About checks verified localized server HTML rather than client JavaScript.

### HTTP 500 correction and final emulator result

The earlier aggregate failure and its 30-second function-timeout log are preserved unchanged as `verification-evidence/netlify-full-emulation-pre-correction.json` and `verification-evidence/netlify-node22-serve-pre-final.log`. They are historical pre-correction evidence, not the current release result.

The investigation made three application/runtime corrections:

- redirect loading now reuses last-known-good rows during a temporary store failure, or caches an empty miss briefly when no good rows exist, instead of turning an unknown route into HTTP 500;
- `.html` and `.htm` page probes now receive the intended HTML 404 with `noindex,follow`, rather than an eventual JSON 404 replacing it;
- canonical, hreflang, Open Graph, structured-data, sitemap and robots URLs use the validated `PUBLIC_ORIGIN`, preventing a staging deployment from silently publishing live-domain URLs.

The final emulator used an isolated Netlify CLI 26.2.0 runtime under Node 22.23.5 with bounded 25-second client requests and no overlapping emulator/build process. `verification-evidence/netlify-full-emulation.json` now records an actual **PASS**: 47/47 redirects, 50/50 byte-identical assets, the exact supplied logo hash, `/en`, `/fr`, `/fr/a-propos`, and HTTP 404 plus `noindex,follow` for `/en/not-a-real-page`, `.html`, `.htm`, `/index.html` and `/index.htm`. The final server log contains no HTTP 500 or task timeout. A separate built-function degraded-routing probe also passes with an intentionally unavailable database. This does not claim that database-dependent content remains available during a database outage.

## Backup, restoration and persistence evidence

An isolated drill created two newly provisioned empty non-production databases, migrated both, seeded only the source, logically exported and restored all **23 application tables**, and compared every table count with **zero mismatches**. A contact written by a cold function process survived a local function rebuild and a separate cold process. Both temporary databases were removed.

This proves the included logical export/import path and local persistence only. It is **not** a provider-native TiDB snapshot restore and **not** a hosted Netlify redeployment test. Media objects require a separate backup/restoration check.

## Browser and responsive verification

| Check | Actual result |
| --- | --- |
| Desktop homepage screenshot and layout review | PASS — 1440×1000 viewport; full-page capture |
| Tablet homepage screenshot and layout review | PASS — 768×1024 viewport; full-page capture |
| Mobile homepage screenshot and layout review | PASS — 375×812; document/client widths both 375 |
| Mobile gallery and contextual image framing | PASS — all 11 photographs visible after explicit lazy-image painting |
| Desktop About page and institutional photography | PASS — all five photographs visible after explicit lazy-image painting |
| Official supplied logo rendering | PASS — exact SHA-256 `276aa845a2dc55776c943eece564072c1307c5267df59f1f07fc85af0fa1afc1` |
| Broken images and horizontal overflow | PASS — none in final desktop/mobile/About/gallery checks |
| Browser console | PASS — 0 errors and 0 warnings |
| Anonymous `/admin` access | PASS — redirected to `/login` |
| Staff login screen | PASS — provider-neutral screen captured; no authenticated browser session claimed |
| Full logged-in browser CMS demonstration | NOT COMPLETED — authenticated server-side workflows passed instead |

An early capture contained unpainted lazy-image placeholders even though requests later completed. Final About and gallery captures scrolled each image into view and were visually inspected; no asset or cropping code change was needed.

## Notification verification and limits

- PASS: contact, protection, volunteer, partnership, newsletter and pledge persistence is independent of notification success.
- PASS: mock transport acceptance is recorded with a mock provider reference and no external-delivery claim.
- PASS: disabled transport records a retryable failure rather than false success.
- PASS: protection-alert bodies exclude submitter name, email and case narrative.
- PASS: the Netlify scheduled function invokes bounded due-notification processing.
- NOT RUN: real external SMTP/Resend delivery, provider webhooks, spam placement or inbox receipt.
- Operational note: `sent` means transport acceptance, not guaranteed inbox delivery. Multi-instance production requires shared/edge rate limiting and notification scheduling/locking review.

## Dependency and security checks

Production audit: **0 advisories**. Full development-inclusive audit: **0 critical, 0 high and 7 moderate findings**. The moderate findings are in development/tooling chains; development servers must not be exposed publicly, and current advisory paths must be reviewed again before release.

Same-origin enforcement, malformed/cross-origin rejection, fixed-window rate limits, session expiration/revocation, deactivated-user denial, RBAC, independent approval, safe content paths, small-cell suppression and real protected-media lifecycle all have passing tests. These tests do not replace an independent penetration test or operational monitoring.

## Explicitly incomplete or externally dependent checks

| Item | Status |
| --- | --- |
| Actual GitHub repository creation/modification | NOT PERFORMED |
| Hosted Netlify staging deployment and staging URL | NOT PERFORMED — no URL exists |
| Hosted Netlify redeployment persistence | NOT RUN |
| Real hosted OIDC-provider login | NOT RUN — local real-RS256 OIDC integration passed |
| Real R2/S3 bucket lifecycle | NOT RUN — local S3-compatible adapter tests passed |
| Logged-in browser CMS demonstration | INCOMPLETE — authenticated server-side workflow tests passed |
| Real SMTP/Resend external email/inbox delivery | NOT RUN — no authorised provider credentials |
| Provider-native database snapshot restore | NOT RUN — isolated logical restore passed |
| Independent WCAG 2.2 AA audit and assistive-technology testing | NOT RUN — implementation targets AA but makes no conformance claim |
| Independent penetration test | NOT RUN |
| Legal, privacy, retention, photography-consent, finance and production approvals | PENDING ASMI AUTHORISATION |
| Public production deployment/DNS/live-domain cutover | NOT PERFORMED — requires explicit ASMI authorisation |

## Evidence files

Machine-readable results are supplied in `verification-evidence/`: full and clean-runner Vitest results, fresh-database and cold-start evidence, HTTP results, Netlify built-function runtime, exact emulator outcome, isolated restoration/persistence, final browser verification, dependency audit and migration/seed safety logs. Final screenshots are supplied in `verification-screenshots/`.
