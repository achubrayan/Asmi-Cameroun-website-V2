# Netlify + GitHub deployment and recovery guide

Status: **implemented and locally verified; not deployed to a hosted Netlify site**. This delivery did not create or overwrite a GitHub repository, Netlify site, database, bucket, identity-provider client or DNS record. The existing `https://asmi-cameroun.org` site remains untouched. A staging URL must be supplied only after an authorised deployment actually succeeds.

Provider limits and prices below were checked on **4 December 2026**. They can change; confirm them in ASMI's provider accounts before enabling a paid service.

## 1. Selected architecture

The existing React/Hono/tRPC/Drizzle application is retained. There is no framework rewrite and no static-only substitute.

| Layer | Netlify deployment |
| --- | --- |
| Browser | React 19 + Vite, emitted to `dist/public` and served by Netlify's CDN |
| Dynamic pages/API | Stable Netlify Functions, with a catch-all `site` function calling the same Hono `app.fetch(request)` |
| Static precedence | `preferStatic: true`; preserved files win before dynamic routing |
| Database | External persistent MySQL-compatible service; TiDB Cloud Starter is the leading option |
| Staff identity | ASMI-controlled generic OIDC, authorization code + PKCE S256, state, nonce and verified email |
| Media | Private S3-compatible bucket with short-lived direct PUT and GET URLs; Cloudflare R2 is the leading option |
| Notifications | Database-first delivery records plus a Netlify Scheduled Function every five minutes UTC |
| Source/verification | ASMI-owned GitHub repository, GitHub pull-request checks and Netlify continuous deployment |

The `site` function embeds the completed browser HTML shell at build time and still performs route-specific server HTML rendering, metadata, real 404 responses, API handling and database-backed 301 redirects. Do not replace it with an SPA `/* /index.html 200` rule: that would hide real 404s and bypass the backend.

### Why Functions rather than Netlify Server

| Criterion | Netlify Functions — selected | Netlify Server — not selected now |
| --- | --- | --- |
| Product state | Established Functions runtime and Scheduled Functions | Early Access at the time of evaluation |
| Node | Repository targets Node.js 22 | Requires Node.js 24 or later |
| Fit | Direct `Request`/`Response` adapter for Hono; static CDN precedence | Also supports Fetch-compatible servers, but would require a newer runtime and another hosted validation cycle |
| Limits | Default 60-second synchronous and 30-second scheduled execution; 6 MB buffered payload | Separate instance model, temporary `/tmp`, configurable scale; defaults to zero minimum instances |
| Cost | Metered by requests, compute, bandwidth and production deploys | Credit consumption and future GA packaging remain a separate commercial review |
| Operational decision | Lowest-change stable target for the current application | Reassess after GA, Node 24 testing and an explicit cost/stability review |

Official references: [Functions configuration and limits](https://docs.netlify.com/build/functions/optional-configuration/), [Scheduled Functions](https://docs.netlify.com/build/functions/scheduled-functions/), [Netlify Server configuration](https://docs.netlify.com/build/server/configuration/).

### Why direct media upload is necessary

Netlify's default buffered request limit is 6 MB, and binary request bodies incur roughly 30% Base64 overhead. The previous 8 MB Base64 flow therefore is not safe in a function. In `MEDIA_STORAGE=s3` mode the staff client now:

1. asks the authenticated server to create a restricted draft media record;
2. receives a ten-minute presigned PUT for one random object key and approved content type;
3. uploads the `File` directly to private S3/R2;
4. asks the server to complete the upload; and
5. succeeds only after the server verifies ownership, exact size, 8 MB maximum, stored type and actual JPEG/PNG/WebP/PDF signature.

Independent publication approval, consent/provenance metadata, audit and deletion remain enforced. Public database records contain object keys, not permanent signed URLs. Kimi mode remains unchanged for the existing preview.

## 2. Implemented repository layout and commands

```text
api/app.ts                              Import-safe Hono application factory
api/boot.ts                             Continuous Node/Kimi entry; no listener on import
api/auth.ts + api/auth/oidc.ts          Provider-neutral authentication and OIDC flow
api/media-storage.ts                    Kimi/S3 media adapter
api/storage-router.ts                   Base64 and direct-upload staff workflows
netlify/functions-src/site.ts           Catch-all application function
netlify/functions-src/notifications.ts  Five-minute UTC retry schedule
scripts/build-netlify-functions.mjs     Node 22 function bundling + HTML embedding
scripts/verify-netlify-runtime.mjs      Built-function isolated runtime checks
scripts/verify-netlify-persistence.mjs  Isolated logical restore/cold-process check
.github/workflows/verify.yml            Clean-runner GitHub verification
netlify.toml                           Build, publish, functions and headers
.nvmrc                                 Node.js 22
.env.netlify.example                   Secret-free hosted configuration template
```

```bash
npm ci --include=dev
npm run check
npm run lint
npm test                         # complete suite in the authorised integration environment
npm run build:netlify            # dist/public + netlify/functions-dist
npm run build                    # retained continuous Node/Kimi artifact
```

Generated `dist`, `netlify/functions-dist` and `.netlify` content is not source and must not be committed. `netlify.toml` is authoritative:

- build command: `npm run build:netlify`;
- publish directory: `dist/public`;
- functions directory: `netlify/functions-dist`;
- build/runtime baseline: Node.js 22.

An early local CLI invocation under Node 20 produced Netlify CLI engine warnings and was not accepted as runtime evidence. The final emulator used an isolated **Netlify CLI 26.2.0 / Node 22.23.5** runtime. The repository and GitHub/Netlify configuration target Node 22; repeat the real hosted build before release.

## 3. Database selection

| Option | Schema compatibility | Free tier / cost posture | Backup and maintenance | Decision |
| --- | --- | --- | --- | --- |
| **TiDB Cloud Starter, MySQL-compatible** | Existing Drizzle adapter, SQL migrations and MySQL protocol retained | Per eligible instance: 5 GiB row storage, 5 GiB columnar storage and 50M RUs/month; consumption billing only after authorisation | Managed; free MySQL Starter has daily backup, one-day retention and fixed backup time; no manual backup or point-in-time recovery on Starter | **Leading choice for staging and low-volume initial production**, with independent exports |
| Netlify Database | PostgreSQL, not a drop-in replacement | Plan-dependent | Managed Postgres service | Not selected; requires a deliberate schema, adapter, migration and data-validation project |
| PlanetScale advertised low-cost product | The reviewed $5 product is PostgreSQL, not the current MySQL/Vitess schema | No free plan in the reviewed offering | Provider-managed, but migration still required | Not selected for this codebase |
| Other managed/self-managed MySQL 8+ | Compatible if SQL/TLS behaviour passes the full suite | Provider-specific; no universal free-tier assumption | ASMI must confirm automated backups, restoration, patching, monitoring and network access | Valid alternative after equivalent restore and load testing |

TiDB free-quota exhaustion can throttle existing connections and deny new ones. It is not an availability guarantee. Starter with an authorised spending limit can configure 1–30 days of backup retention; point-in-time recovery still requires a different supported plan. Keep independent encrypted logical exports regardless of provider backups.

Official references: [TiDB plan and free quotas](https://docs.pingcap.com/tidbcloud/select-cluster-tier/), [Starter/Essential backup behaviour](https://docs.pingcap.com/tidbcloud/backup-and-restore-serverless/?plan=starter&compatibility=mysql).

### Provision an isolated database

1. Create separate staging and production instances/databases under ASMI's authorised organisation. Never point initial verification at the current site's database.
2. Choose a region close to the Netlify function region where practical; confirm data-residency and TLS requirements. TiDB Cloud requires TLS and commonly uses port 4000.
3. Create least-privilege runtime credentials. Use a separate migration identity where practical. Restrict source networks if the provider supports Netlify's available connectivity model; do not assume a fixed Netlify egress IP.
4. Store `DATABASE_URL` only in the Functions secret scope. Do not expose it through `VITE_*`, logs, screenshots or the repository.
5. From an authorised operator environment, run the migration and seed explicitly; Netlify build must not migrate or seed automatically:

```bash
npm run db:migrate
npx tsx db/seed.ts              # only on the newly migrated empty staging database
```

The seed refuses a database that already contains pages unless an explicit staging-only override is supplied. Never use that override as a production repair. The three migrations create 23 application tables plus Drizzle's migration journal.

## 4. OIDC staff authentication

**Selected staging provider: Auth0, using an ASMI-owned tenant and a Regular Web Application.** Auth0's current Free plan is $0/month for up to 25,000 monthly active users; Essentials is listed from $35/month for up to 500 MAUs. These are provider allowances, not enabled ASMI subscriptions. Auth0 supports the required OIDC authorization-code flow, exact callback registration and PKCE S256. MFA factors and policies are plan-dependent: ASMI must confirm that MFA can be enforced on the chosen tenant or through an approved upstream institutional connection before staff access is accepted. If that cannot be done on Free, leave hosted login disabled pending an explicit provider/plan decision; do not weaken the MFA requirement or enable a paid plan silently. Official references: [Auth0 pricing](https://auth0.com/pricing), [OIDC authorization-code flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow), [PKCE](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow-with-pkce), [MFA plan availability](https://auth0.com/docs/secure/multi-factor-authentication).

The application keeps the existing user records, 12-hour HTTP-only application sessions, role-change revocation, deactivation, granular RBAC, independent approval and audit. The legacy `kimi_sid` cookie name is retained for compatibility; in OIDC mode it contains the application session, not a Kimi login dependency.

1. Create separate staging and production Auth0 applications in ASMI's authorised tenant. Select **Regular Web Application**, allow only the authorization-code grant, use `client_secret_basic` for token-endpoint authentication, and retain the application's PKCE S256 requirement. Disable public self-sign-up; provision named staff manually and require verified organisational email addresses. Do not enable implicit/password grants for this CMS.
2. Use confidential-client authorization code flow with PKCE S256. Set scopes to `openid profile email`.
3. Register the exact callback, with no trailing slash added to the callback path:
   - staging: `https://<fixed-staging-host>/api/oauth/callback`;
   - production: `https://<approved-production-host>/api/oauth/callback`.
4. Configure `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_ALLOWED_DOMAIN` and `OWNER_EMAIL` using `.env.netlify.example`.
5. Require MFA and institutional account policies at the identity provider. The application requires a verified email; domain restriction is an additional control, not a substitute for provider access policy.
6. First login bootstraps `super_admin` only for an exact verified `OWNER_EMAIL` match. Remove/change that bootstrap only through a reviewed operational procedure after another authorised owner exists.
7. Add granular roles in People & roles. Never create a public default administrator or known password.
8. Test login, unauthorised domain denial, sign-out, role-change revocation and deactivation. Also revoke access at the identity provider during an incident.

Random deploy-preview URLs normally cannot share one exact OIDC callback. Use a fixed staging/branch hostname for staff-login demonstrations. Do not register wildcards or untrusted preview callbacks merely to make login convenient.

## 5. Private R2/S3 media

Cloudflare R2 Standard currently includes 10 GB-month storage, 1M Class A operations and 10M Class B operations per month. Beyond allowance, Standard is listed at $0.015/GB-month, $4.50/million Class A and $0.36/million Class B; Internet egress is free. These are quotas/rates, not an enabled ASMI entitlement.

1. Create separate private staging and production buckets in ASMI's Cloudflare account. Do not enable public bucket access.
2. Create a dedicated API token limited to the required bucket and object operations. Keep the access key and secret server-only.
3. Set `S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com`, `S3_REGION=auto`, the bucket and credentials.
4. Configure bucket CORS for exact staging/production site origins, `PUT` and the required `Content-Type` header. Include an exact additional origin only when needed. Do not use `*` for an institutional staff upload bucket.
5. Upload a non-institutional test PNG through the staff UI; independently approve it; retrieve it through `/api/media/:id`; then delete it and confirm both record and object are gone.
6. Configure lifecycle/retention only after ASMI approves media retention and withdrawal rules. Back up or replicate the objects separately from the database.

Official references: [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [R2 presigned URLs and browser CORS](https://developers.cloudflare.com/r2/api/s3/presigned-urls/). AWS S3 or another compatible provider can be used through the same adapter, but its endpoint, path-style behaviour, CORS, credentials and limits need a fresh lifecycle test.

## 6. Email and scheduled retries

Public submissions persist in MySQL independently of notification success. Email alerts contain only submission kind, numeric reference and secure review link; protection alerts contain no name, narrative or case details.

1. Leave `EMAIL_TRANSPORT=disabled` until sender, recipients and retention are approved. `mock` proves application acceptance only and sends no external email.
2. For Resend, verify the ASMI sender domain, create a restricted server-only API key and set `EMAIL_TRANSPORT=resend`. For SMTP, use an authenticated institutional account and the approved host/port/TLS settings.
3. The `notifications` function runs `*/5 * * * *` UTC, processing at most 20 due rows. Netlify documents a 30-second scheduled-function limit; monitor duration and backlog.
4. Netlify automatically schedules only published production deploys. Deploy Previews and branch deploys require the authorised **Run now** action in Netlify's Functions UI for a manual retry test.
5. Submit a harmless staging contact, read back the restricted queue, invoke the scheduled function manually and inspect the provider response. `sent` means transport acceptance, not proven inbox delivery. Confirm actual receipt separately.
6. Do not expose a public retry URL. Scheduled functions are not directly URL-invokable in production.

Resend's reviewed Free plan is $0/month for 3,000 emails/month, 100/day, three domains and 30-day data retention. Pro starts at $20/month for 50,000 emails/month. No provider account or paid plan was enabled. Reference: [Resend pricing](https://resend.com/pricing).

## 7. GitHub and Netlify setup without overwriting existing infrastructure

### Repository ownership

1. Create a **new private ASMI-owned repository** for the replacement, or obtain explicit written approval before adding a branch to the existing repository. This delivery did not do either.
2. Add the corrected source, including migrations and lockfile. Never add `.env`, credentials, generated function bundles, scratch databases or unsafe logs.
3. Protect `main` and `staging`; require pull-request review and the GitHub verification workflow. Grant least-privilege access and enable organisation MFA.
4. The workflow uses an ephemeral MySQL service for clean-runner checks. The real Kimi storage lifecycle test is excluded there because it requires platform credentials; the S3 adapter, OIDC flow and all other tests remain in the clean-runner suite. Run the complete **39-test suite across 11 files** in the authorised integration environment before release.

### Separate Netlify sites

Use separate staging and production sites rather than relying on one site's variables for both environments. Current Free/Personal credit-based plans do not include environment-variable scoping by deploy context or feature; Pro includes those team controls. Separate sites also reduce the risk of previews writing to production.

| Setting | Staging | Production |
| --- | --- | --- |
| Repository | Same approved private repository | Same approved private repository |
| Branch | `staging` | `main`, only after authorisation |
| Database | Staging-only | Production-only |
| Bucket/OIDC client/email sender | Staging-only | Production-only |
| `PUBLIC_ORIGIN` | Exact fixed staging HTTPS origin | Exact approved production HTTPS origin |
| Netlify deploy previews | Enabled for reviewed pull requests; test data only | According to approved workflow; never production data in previews |

Netlify build settings must match `netlify.toml`; do not select a static-only deployment. Do not add a blanket SPA redirect. Add all runtime variables with Functions access, then redeploy so the deployed functions receive their values. Builds do not require production secrets. On plans supporting scopes, restrict secrets to Functions unless an authorised local migration explicitly needs them.

Netlify production deploys, compute, requests and bandwidth consume credits. Deploy Previews are listed as unlimited on the current pricing page, but the external database, storage and email usage they trigger is not free by implication.

## 8. Cost envelope and ownership

No paid service was enabled and no charge was incurred by this delivery.

| Item | Free-quota staging posture | Current paid reference | Operational caveat |
| --- | --- | --- | --- |
| Netlify | 300 credits/month hard limit | Personal: $9/month with 1,000 credits; Pro starts at 3,000 credits, confirm its current account price | Free hard-limit exhaustion pauses projects; auto recharge is off by default and must remain off without approval |
| Netlify meters | Within included credits | 10 credits/GB-hour compute; 2 credits/10,000 web requests; 20 credits/GB bandwidth; 15 credits/published production deploy | One credit pool also covers deploys; monitor all sites on the account |
| TiDB MySQL Starter | $0 within eligible storage/RU quotas | Region/provider-dependent RU charges after authorised spending limit | One-day free backup retention is insufficient as ASMI's only recovery copy |
| Cloudflare R2 Standard | $0 within 10 GB-month, 1M Class A and 10M Class B monthly allowances | $0.015/GB-month; $4.50/million Class A; $0.36/million Class B | Egress free; operation usage still matters |
| Resend | $0 within 3,000/month and 100/day | Pro from $20/month | Sender verification and actual inbox testing remain required |
| Auth0 OIDC | $0 on Free within 25,000 MAUs | Essentials from $35/month for up to 500 MAUs | MFA factor/policy availability is plan-dependent; verify enforcement before enabling staff login |
| GitHub | Free organisation: unlimited public/private repositories and 2,000 CI/CD minutes/month | Paid only if ASMI needs additional controls/minutes | Private-repository Actions consume included minutes; protect branches and require MFA |
| Domain | Existing ASMI domain cost unchanged | Registrar/DNS provider-specific | No DNS change is included |

A small authorised staging environment can therefore target **$0/month within all free quotas**, with no availability or recovery guarantee. A single-operator low-volume paid baseline can start at **$9/month plus usage, identity-provider and domain costs** using Netlify Personal while retaining free-quota TiDB/R2/Resend. That is not a recommendation to use a personal plan for institutional governance. For shared team secrets, deploy-context controls and multiple operators, budget Netlify Pro at the current checkout price and consider longer database backup retention; do not describe the total as $9.

Official reference: [Netlify pricing and credit behaviour](https://www.netlify.com/pricing/). Existing legacy Netlify accounts may have different plan terms; ASMI's account dashboard is authoritative.

All GitHub, Netlify, database, storage, identity and email accounts must belong to ASMI or its explicitly authorised operator. Use institutional recovery contacts, named owners, least privilege, MFA and documented offboarding. Do not leave the only administrative access in a developer's personal account.

## 9. Required hosted verification before approval

The following must run against the actual new Netlify staging site and authorised providers. A successful build alone is insufficient.

1. Confirm both functions deploy, the fixed staging URL serves `/en`, `/fr` and `/fr/a-propos`, and language switching preserves the equivalent route.
2. Exercise administrator OIDC login in a real browser, then create/edit/review/independently approve/publish a harmless bilingual test article and remove it afterward.
3. Confirm anonymous admin denial, role restrictions, sign-out revocation, role-change revocation and deactivation.
4. Submit every public form and read back persistence/restricted queues. Test unsubscribe without exposing its private token in logs.
5. Perform the direct R2/S3 upload → metadata/signature completion → independent approval → retrieval → deletion lifecycle.
6. Invoke scheduled retries manually on staging, confirm provider acceptance and separately verify actual email receipt. Never mark disabled/mock delivery as externally delivered.
7. Crawl all 47 seeded redirects and all 50 preserved public files; check the exact supplied logo hash, PDFs, metadata, canonical/hreflang, structured data, sitemap, robots and real 404 `noindex,follow`.
8. Record desktop/tablet/mobile screenshots, console errors, failed requests and keyboard/mobile checks.
9. Trigger a second Netlify deploy without reseeding. Confirm the prior harmless database submission and approved test media still resolve. Delete the test records only after persistence is demonstrated.
10. Export and restore the database and media into another isolated namespace, then run read-back checks. Do not restore over production.
11. Review function duration, database RUs/connections, storage operations, credit use, logs and throttling alerts before cutover.

## 10. Backup, restoration and rollback

The included isolated drill created two new empty non-production databases, migrated both, seeded only the source, logically exported/restored all **23 application tables**, compared every table count with **zero mismatches**, and confirmed a contact survived a local function rebuild and separate cold processes. Both verification databases were dropped. This was a logical drill, **not** a provider-native TiDB snapshot restore and **not** a hosted Netlify redeployment test.

Before an authorised release:

1. Record the Git commit, Netlify deploy ID, Drizzle migration journal and configuration version.
2. Take a consistent encrypted MySQL export and verify it by restoring into an isolated database. Protect credentials in a protected client configuration rather than command history.
3. Export/inventory every referenced object key and verify media restorability. Database backup alone does not preserve uploads.
4. Retain public source assets, legal documents, redirect records and required audit records under approved retention. Encrypt restricted queue exports and minimise personal data.
5. Define ASMI-approved recovery-point/recovery-time objectives, backup owner, encryption, off-site retention and restore authority.

Rollback to a prior Netlify deploy through the authorised operator. This restores application/static/function code, not database or object-storage state. Do not run a destructive down migration or reseed to make an old release fit. If schema compatibility is uncertain, restore into a separate recovery environment and follow the approved data-reconciliation procedure. Keep the current site running until written cutover approval.

## 11. Authorised production cutover

1. Obtain explicit written approval naming the release, cutover window, operator and rollback owner.
2. Freeze editorial/finance changes, reconcile the labelled 107,000 FCFA aggregate separately from pledges, and take final backups.
3. Deploy the approved commit to the production Netlify site and repeat hosted checks on its Netlify hostname before any DNS change.
4. Only then change the existing site's repository connection, production branch, Netlify site, DNS or domain as explicitly authorised. None of these is authorised implicitly by source delivery.
5. Verify HTTPS, OIDC callbacks/cookies, forms, CMS, uploads, redirects, SEO, schedules and contribution totals during the observation period.
6. Roll back traffic/application immediately if critical checks fail; invoke the approved data recovery procedure separately if data was affected.

## 12. Evidence boundary and outstanding approvals

Completed locally: **39/39 tests across 11 files**; **38/38 clean-runner tests across 10 files** with only real Kimi object storage excluded; source TypeScript/lint; continuous and Netlify builds; built-function English/French SSR, real 404/`noindex`, database API, redirect, anonymous denial, contact read-back and scheduled retry; exact supplied logo hash; isolated logical restoration across 23 tables; cold-process persistence after local rebuild; and final production-browser desktop/tablet/mobile review.

The final clean Node 22 emulator run is **PASS**: **47/47 redirects, 50/50 byte-identical assets, the exact logo hash, English/French pages, and 404 plus `noindex,follow` for the base unknown page and all four `.html`/`.htm` variants**. Its log contains no HTTP 500 or function timeout. The earlier HTTP 500 investigation identified two application corrections: redirect-store failures now retain last-known-good redirects or return a bounded cache miss instead of turning an unknown route into HTTP 500, and pretty-file 404 probes now render the HTML `noindex` page rather than a final JSON 404. Canonical, hreflang, Open Graph, structured-data, sitemap and robots URLs now follow the validated HTTPS `PUBLIC_ORIGIN`, so staging does not silently advertise the live domain. A separate degraded-routing probe passes with an intentionally unavailable database. Dynamic content that genuinely requires the database is not claimed available during an outage. The earlier failing aggregate and timeout log are preserved as `netlify-full-emulation-pre-correction.json` and `netlify-node22-serve-pre-final.log`; they have not been overwritten or relabelled.

Not completed: an actual GitHub repository change; hosted Netlify staging deployment or URL; hosted redeployment persistence; real hosted OIDC login; real R2/S3 bucket lifecycle; real external email delivery; provider-native snapshot restore; full authenticated browser CMS demonstration; independent WCAG 2.2 AA audit; and production cutover. The S3 adapter was tested against a local compatible service, and OIDC against a local real-RS256 mock provider.

Legal wording, photography consent/withdrawal, retention schedules, phone/budget/contribution verification, staff identities/roles, provider ownership, email routing, backup objectives and finance/payment approvals remain outstanding. No survivor case-management system or payment checkout is included. No fabricated partner, donor, research, impact, biography, activity or Africa CDC/African Union relationship may be added during migration.
