# Deployment, migration, portability and recovery guide

## Release status and authority

Version 2.1 has been built and exercised in an isolated test environment. It is not publicly deployed by this delivery. No GitHub repository, Netlify site, DNS record, production host, live-domain configuration or existing production database has been changed. A saved preview is not publication; production release requires an explicit authorised ASMI decision.

The selected independent-hosting target is **GitHub → Netlify Functions + persistent MySQL + OIDC + private S3-compatible storage**. Its implemented adapters and provider-specific procedure are in `NETLIFY_DEPLOYMENT.md`. This document retains the runtime-independent operational controls.

## 1. Hosting and control model

### Kimi-supported preview/runtime

The existing supported runtime provides React/Hono application serving, MySQL-compatible persistence, Kimi OAuth and protected object storage. ASMI controls editorial decisions and role assignments; the platform operator controls the underlying runtime, OAuth service, object-storage infrastructure and availability. Runtime secrets remain server-side. A preview URL is non-production and does not change ASMI's live domain.

### Independent ASMI-controlled hosting

ASMI or its appointed operator controls the GitHub/Netlify configuration, MySQL 8+ service, OIDC provider, private object storage, email provider, secrets, monitoring, backups and exports. Kimi login and platform storage do not automatically travel with a ZIP export, so equivalent adapters are now implemented rather than left as future recommendations.

| Concern | Implemented adapter/location | Independent-host requirement |
| --- | --- | --- |
| Authentication | `api/auth.ts`, `api/auth/oidc.ts`, provider-neutral `src/pages/Login.tsx` | Configure exact OIDC callbacks, verified email and owner email; retain MFA at the provider, application sessions, RBAC and revocation tests |
| Database | Drizzle + `DATABASE_URL`; three reviewed migrations | Provision MySQL-compatible storage, least-privilege users and separate staging/production data; apply reviewed SQL only |
| Media | `api/media-storage.ts`, `api/storage-router.ts` | Use a private S3-compatible bucket, exact CORS and server-only credentials; preserve consent/provenance and independent approval |
| Runtime | `api/app.ts`, `api/boot.ts`, `netlify/functions-src/*` | Use the complete function deployment, not static `dist/public` alone; Node 22 is configured |
| Secrets | `.env.example`, `.env.netlify.example` | Use managed function-scoped secrets where available; separate contexts and never expose secrets through `VITE_*` |
| Notifications | `api/notifications.ts`, scheduled Netlify function | Configure approved SMTP/Resend only after domain/recipient approval; retain database-first retry records |
| Backups/exports | Source, logical database export and object keys | Schedule encrypted database dumps and media replication/export; retain matching releases and test restoration separately |

The continuous Node/Kimi deployment remains supported. `NOTIFICATION_WORKER=disabled` prevents its indefinite retry interval when another scheduler is responsible. Netlify runs the included scheduled function instead.

## 2. Isolated staging preparation

1. Create a genuinely empty MySQL-compatible database and separate storage namespace. Never use the existing production database for initial verification.
2. Install locked dependencies with `npm ci --include=dev`.
3. Create `.env` from `.env.example`, or configure hosted values from `.env.netlify.example`. Set `PUBLIC_ORIGIN` to the exact HTTPS staging origin. Do not commit `.env`.
4. For Kimi mode, configure `OWNER_UNION_ID` and the platform-provided OAuth/storage values. For OIDC mode, configure the issuer, client, exact `/api/oauth/callback`, allowed domain and verified `OWNER_EMAIL`.
5. For S3 mode, keep the bucket private, use a least-privilege token and exact-origin CORS. The staff browser uploads directly to S3; completion still requires server-side ownership, size, type and signature verification.
6. Leave `EMAIL_TRANSPORT=disabled`, or use `mock` for local tests. Neither proves external delivery. Configure real SMTP/Resend only with authorised credentials and recipients.

## 3. Fresh database creation, migration and seed

The three reviewed migrations and matching Drizzle metadata are versioned together:

- `0000_dapper_kulan_gath.sql`: recovered baseline, 21 application tables; no destructive statements or seed inserts.
- `0001_smooth_iceman.sql`: page blocks, notification deliveries, dataset categories and user lifecycle columns.
- `0002_common_arachne.sql`: additive institutional workflow fields.

For a newly created empty database:

```bash
npm run db:migrate
npx tsx db/seed.ts
```

The verified seed creates 38 pages, three homepage section records, four honestly labelled programmes, four existing news records, six resources, two events, six public team profiles, three public policy records, 47 redirect records (a superset of the required 43), two collaboration records, two public settings and the labelled migrated contribution aggregate. Fresh migration produces 23 application tables plus Drizzle's journal.

The seed refuses by default when the target already contains pages. `SEED_ALLOW_EXISTING=yes` is an explicit staging-only override, not a production migration instruction. Even with the override, editorial fields and redirect destinations are preserved rather than blindly replaced. Never run the seed against production merely to resolve missing content. Do not run migration/seed automatically in every Netlify build.

The 107,000 FCFA row is a preserved public aggregate pending authorised source-record reconciliation, not evidence of individual underlying donations. Programme implementation states remain honest: proposed/seeking funding and under development are not completed work.

For later changes, run `npm run db:generate`, inspect the generated SQL/snapshot/journal, test on a restored staging copy, then run `npm run db:migrate`. Never use `db:push --force`, drop tables to bypass a failure or alter the recovered baseline to hide migration history.

## 4. Build, server rendering and run

Continuous Node/Kimi artifact:

```bash
npm run check
npm run lint
npm test
npm run build
npm start
```

Netlify artifact:

```bash
npm run build:netlify
```

The continuous build creates `dist/public` and `dist/boot.js`. The Netlify build creates `dist/public` plus `netlify/functions-dist/site.js` and `notifications.js`. `scripts/copy-public.mjs` inventories every file under `public`, retries transient filesystem copies and fails if any source file is missing or size-mismatched. The final verified inventory contains 50 preserved public files. The supplied logo is never regenerated.

The Hono application emits route-specific HTML without requiring browser JavaScript for public definitions. It supplies titles/descriptions, canonical and alternate-language links, Open Graph fields, NGO/Article structured data where applicable, readable fallback content and real 200/404 statuses. Unknown or unpublished routes receive `noindex,follow`. Client-side metadata remains available during navigation.

On Netlify, `preferStatic: true` lets preserved static files win while dynamic requests reach the same application. Do not add a blanket SPA rewrite. Missing assets remain real 404s. `sitemap.xml`, `robots.txt`, the manifest and `sw.js` are production routes/assets, not development-only conveniences.

## 5. Content and legacy migration plan

1. Inventory the current site and export content, original documents, image originals, public news timestamps and public channel URLs.
2. Compare staged records with their sources. Do not infer missing biographies, partnerships, donors, impact, results or research.
3. Preserve the supplied ASMI logo byte-for-byte. Retain official photographs only with institutional context, focal framing, meaningful alternative text and approved consent/permission metadata.
4. Reconcile the migrated contribution aggregate against authorised finance evidence. Keep pledges and confirmed contributions separate throughout import.
5. Import only approved public documents. Do not upload internal minutes, identity records, finance registers, survivor records or restricted safeguarding material to public storage.
6. Test all 47 seeded legacy paths; the set covers the required 43. Redirects are active database records with permanent 301 behaviour; preserve destinations during route changes.
7. Verify English/French equivalents, language-specific slugs, canonical links, `hreflang`, sitemap entries, Open Graph metadata and Article markup for published news.
8. Obtain legal, safeguarding, data-protection, finance and executive sign-off before declaring migration complete.

## 6. Required release verification

- `npm run check`, `npm run lint`, the complete automated suite and both build targets pass.
- A continuous production cold start succeeds against the final migrated database; the actual hosted Netlify functions also pass their own cold-start checks.
- Crawl sitemap URLs, all 50 public files/PDFs and all 47 redirects; investigate unexpected 404/500 responses.
- Verify non-JavaScript HTML, metadata, structured data, canonicals, `hreflang`, robots, service worker and real unknown-route 404s.
- Test desktop, tablet and narrow mobile layouts, keyboard navigation, visible focus, reduced motion, low-bandwidth behaviour and all principal forms.
- Submit every public form and independently read back persistence and restricted review state. Confirm notification failure never changes successful persistence into a failed public request.
- Verify anonymous and unprivileged denial, independent approval, high-risk executive publication, role-change revocation, sign-out revocation and staff deactivation.
- Verify page-section editing/reordering/hiding/publication, bilingual articles, programme details, public-setting draft privacy, navigation and media replacement.
- Verify approved aggregate datasets, methodology/source labels, category filtering, CSV export and honest empty states. Positive cells below five must be suppressed server-side before display or export.
- In each selected storage mode, upload, preview, independently approve and delete a non-institutional test object; confirm record and object are absent afterward.
- Test email with mock/failure states and then an authorised real provider. Transport acceptance is not inbox delivery.
- Demonstrate that data and media persist after a real hosted redeployment without reseeding.
- Remove temporary verification records and identities before handover. Keep retained evidence free of credentials and sensitive form content.

## 7. Notifications and operational behaviour

Public submissions are authoritative in MySQL regardless of email state. Notification rows have a unique deduplication key, recipient, transport, attempts, retry time, provider message ID and bounded error state. Administrative messages contain only the submission kind, numeric reference and secure review URL. Protection messages do not contain identity, message or case details. Subscriber confirmations contain the private unsubscribe link; only token hashes are stored in subscriber records.

Supported transports are authenticated SMTP, Resend HTTPS API and explicitly labelled mock. Disabled or failed transport creates a retry/failure record rather than a false success. `sent` means accepted by the configured transport, not delivered to an inbox.

The continuous production process checks due retries every 60 seconds unless `NOTIFICATION_WORKER=disabled`. Multiple continuous instances require an external scheduler/queue or database locking review to avoid duplicate provider submissions. Netlify uses the included five-minute UTC scheduled function with a batch limit of 20. Netlify automatically schedules it only on published production deploys; authorised manual invocation is required for preview/branch testing. Monitor its 30-second scheduled execution limit and backlog.

No bulk newsletter-sending service is configured. A subscription preference and unsubscribe workflow do not constitute a campaign platform.

## 8. Security, privacy and retention

- Same-origin checks, Zod validation, consent, honeypots and fixed-window IP limits protect public mutations. The in-memory limiter is per-process and resets on restart; serverless/multi-instance production needs shared/edge rate limiting and abuse monitoring before relying on it as the sole abuse control.
- OIDC uses discovery, authorization code flow, PKCE S256, state, nonce, verified email and an optional allowed domain. Production issuers must use HTTPS. Kimi token verification remains in Kimi mode.
- ASMI enforces a 12-hour application session policy, rejects deactivated users and revokes earlier sessions on sign-out, role change or access change. Production incident procedures should also revoke access at the identity provider.
- Protected media checks JPEG/PNG/WebP/PDF signatures, size, provenance, permission and consent metadata. Public media resolves only after publication approval; databases store keys rather than expiring signed URLs.
- Public datasets are validated, independently reviewed and filtered for positive values below five. This is a safety control, not proof that an aggregate cannot be re-identified; human methodology review remains mandatory.
- Public forms must not collect survivor narratives, identity documents, medical/immigration records, exact protected locations or other sensitive case records. There is no public survivor case-management module or payment checkout.
- Automatic retention/deletion schedules are not enabled. ASMI must approve schedules for each submission type, subscriber/pledge record, media asset, notification body and audit log, then implement and test deletion/anonymisation under that policy.
- Audit records support accountability but do not replace source evidence, legal records or safeguarding systems.

## 9. Backup, export and recovery

Before migration and each production release:

1. Take a consistent encrypted MySQL backup and record the migration version and application release.
2. Export/inventory object-storage keys and verify referenced objects. Database backups alone do not preserve media.
3. Preserve public source assets, documents, redirect records and audit logs. Keep secrets in the approved manager, not in source archives.
4. Export restricted queues only through an authorised operational procedure; minimise personal data and encrypt exports.
5. Restore into an isolated database and storage namespace; verify counts, bilingual routes, protected media, public totals and audit continuity before reopening forms.

An isolated logical drill **was completed**: two newly created empty non-production databases were migrated; the source was seeded; all 23 application tables were exported/restored with zero count mismatches; and a contact survived a local Netlify function rebuild and separate cold processes. Both databases were dropped afterward. This does not prove provider-native snapshot recovery, an RPO/RTO, hosted Netlify redeployment persistence or media restoration. Those hosted/provider checks remain release gates.

ASMI must approve recovery-point/recovery-time objectives, backup ownership, encryption, off-site retention and restoration authority. Never restore a stale financial aggregate over newer reconciliation without finance review.

## 10. Authorised cutover and rollback

1. Freeze editorial and finance changes during final reconciliation.
2. Take final backups and record the prior release, migration version and public totals.
3. Deploy to the approved target and repeat hosted release checks before changing public traffic.
4. Only after written authorisation, make the repository/site/DNS/hosting change through the responsible administrator.
5. Verify HTTPS, secure cookies, OIDC callback, public forms, protected staff routes, documents, redirects, metadata and service worker.
6. Monitor errors, notification retries, queues and finance totals during the agreed observation period.

Rollback to the prior application/hosting configuration if critical checks fail. Application/Netlify deploy rollback does not reverse a database migration or object-storage change. Restore data only under the approved recovery procedure. Increment the service-worker cache version when cached shell assets change; keep `/api/`, `/admin` and `/login` outside offline caching.

## 11. Dependency and test status at handover

The final automated suite contains **39 tests across 11 files**, including security, session, workflow, form, finance, dataset, notification, redirect-store degradation, real Kimi protected-storage, local RS256 OIDC and local S3-compatible coverage. The clean-runner selection contains **38 tests across 10 files**. Dependency audit evidence was regenerated at final packaging and must be regenerated again immediately before release because advisory status changes.

The authenticated tRPC/database workflows were exercised with role records, and OIDC login/callback/session was exercised through a local provider. A full hosted logged-in browser CMS demonstration remains outstanding; local integration success must not be represented as that demonstration. Real hosted OIDC, R2/S3 and email lifecycle checks also remain outstanding.

## 12. Outstanding approvals before production

- Legal review of institutional, safeguarding, privacy, cookie, terms, accessibility and referral wording.
- Retention/deletion schedules and operational incident contacts.
- Administrative verification of the provisional public calls number `+237650801759`.
- Verification of the proposed Safe Choices, Safe Return budget of 11,520,000 FCFA and the 2,880,000 FCFA community launch target against approved sources.
- Authorised reconciliation of the migrated 107,000 FCFA aggregate.
- Photography permissions, captions, alternative text, consent and withdrawal requirements.
- Staff identities, role assignments, session policy, backup ownership and recovery objectives.
- Approved OIDC provider, email provider, sender domain, routing, spam controls and operational monitoring.
- Data-protection and executive approval for every future public dataset, methodology and aggregation level.
- Approved collection accounts, integrations and finance/legal authority before any future checkout; none is enabled now.
- Final authorised GitHub/Netlify deployment decision, cutover window, responsible operator and rollback owner.
