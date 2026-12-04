# ASMI-Cameroun V2.1 — authorised staging setup checklist

Status on **4 December 2026**: the corrected staging candidate is locally verified. No ASMI GitHub repository, Netlify site, hosted database, bucket, Auth0 tenant, email sender, staging URL, DNS record or production resource has been created or changed. This checklist authorises nothing by itself. Complete it only through ASMI-approved accounts and access.

## 1. Selected isolated staging services

| Layer | Selected provider and configuration | Starting cost posture |
| --- | --- | --- |
| Source | New private repository in an ASMI-controlled GitHub organisation; `staging` branch; no force-push over existing repositories | GitHub Free organisation: unlimited public/private repositories and 2,000 CI/CD minutes/month |
| Application | New separate ASMI-controlled Netlify site; Node 22; `netlify.toml` build; full Functions backend and CMS | Free: 300 credits/month hard limit; Personal: $9/month with 1,000 credits; auto recharge remains disabled |
| Database | New MySQL-compatible TiDB Cloud Starter instance, staging only | Free quota per eligible instance: 5 GiB row storage, 5 GiB columnar storage and 50M RUs/month |
| Staff identity | ASMI-owned Auth0 tenant, Regular Web Application, authorization code + PKCE S256 | Free: $0/month up to 25,000 MAUs; MFA availability must be verified before enabling staff access |
| Media | New private Cloudflare R2 Standard bucket, staging only | Free allowance: 10 GB-month, 1M Class A and 10M Class B operations/month |
| Notifications | Resend, restricted API key, approved staging sender and recipients; scheduled Netlify retry function | Free: 3,000 emails/month, 100/day, three domains and 30-day retention |

No credit card, spending limit, auto recharge or paid upgrade is approved by this checklist. Provider terms can change; the ASMI account checkout and current official documentation are authoritative.

## 2. Accounts and ownership ASMI must establish

1. **GitHub:** name the organisation owner and repository maintainer; enable organisation MFA; create a new private repository, for example `asmi-cameroun-v21`, without overwriting any existing repository.
2. **Netlify:** name the team owner; create a completely separate site, provisionally `asmi-cameroun-v21-staging` subject to availability. Do not connect it to the current production site or inherit its environment variables.
3. **TiDB Cloud:** create a new MySQL-compatible Starter instance in ASMI's organisation. Choose a region after data-residency review. Do not use the current website database.
4. **Auth0:** create an ASMI-owned staging tenant/application with two named recovery administrators. Confirm MFA enforcement or an approved upstream institutional identity connection before enabling login.
5. **Cloudflare:** create an ASMI-owned private R2 bucket, for example `asmi-v21-staging-media`, and a token restricted to that bucket. Do not enable public bucket access.
6. **Resend:** create an ASMI-owned account and restricted sending key. Approve the sender and recipients. Verifying an ASMI sender subdomain may require new DNS records; those specific records require separate approval and must not alter the live website records.
7. **Recovery:** assign named owners for GitHub, Netlify, database export/restore, media recovery, identity recovery and email incidents. Do not leave sole access in a developer's personal account.

## 3. Authorised access boundary

ASMI can either have its operator perform the account connections and commands, or grant time-limited least-privilege access through an approved secure channel. Do not send passwords, API keys, tokens, client secrets or database URLs in chat or commit them to GitHub.

Required non-secret details before configuration:

- GitHub organisation and new private repository URL;
- new Netlify site name/team and the fixed staging hostname after allocation;
- selected database region and non-secret hostname;
- Auth0 tenant issuer and authorised owner email;
- R2 bucket name and endpoint;
- approved email sender and test recipient addresses.

Secrets must be entered directly into the relevant provider's protected environment/secret store. A real staging URL and repository details can be reported only after those resources actually exist.

## 4. GitHub and Netlify connection

1. Extract the corrected staging-candidate archive into a clean directory and inspect it. Do not use the earlier archive that predates the redirect/origin corrections.
2. Initialise or use the new repository without rewriting existing history; commit source, migrations, lockfile and documentation only. Never add `.env`, `node_modules`, `dist`, `netlify/functions-dist`, `.netlify`, credentials or unsafe logs.
3. Create and protect `staging`; require pull-request review and the included GitHub verification workflow. Keep `main` untouched until a later authorised production decision.
4. In the new Netlify site, choose the new repository and `staging` branch. Confirm:
   - build command: `npm run build:netlify`;
   - publish directory: `dist/public`;
   - functions directory: `netlify/functions-dist`;
   - Node version: `22`.
5. Do not add an SPA catch-all rewrite. The included `site` function must handle dynamic pages/APIs and real statuses, with `preferStatic: true` for preserved files.
6. Add runtime variables through Netlify's protected Functions configuration from `.env.netlify.example`; do not expose any through `VITE_*`. Redeploy after adding them.
7. Set `PUBLIC_ORIGIN` to the exact fixed staging HTTPS origin, with no path, query or trailing slash. Set `AUTH_PROVIDER=oidc`, `MEDIA_STORAGE=s3`, `NOTIFICATION_WORKER=disabled`, and generate a new long random `AUTH_SECRET` for staging.

## 5. Provider configuration

### TiDB Cloud

1. Create separate least-privilege runtime and migration credentials where practical.
2. Store the TLS-capable MySQL `DATABASE_URL` only in the protected operator environment and Netlify Functions secrets.
3. From the authorised operator environment, run only against the new empty staging database:

```bash
npm ci --include=dev
npm run db:migrate
npx tsx db/seed.ts
```

4. Verify 23 application tables plus Drizzle's migration journal, 38 pages and 47 active redirects. Run the seed a second time and require refusal. Never set `SEED_ALLOW_EXISTING` for a production repair.
5. Retain independent encrypted logical exports. Free MySQL Starter has daily automatic backups with one-day retention, no manual backups and no point-in-time recovery; that is not sufficient as ASMI's only recovery copy.

### Auth0

1. Create a **Regular Web Application**. Allow authorization code only; disable implicit and resource-owner password grants. Use `client_secret_basic` at the token endpoint and preserve PKCE S256.
2. Disable public sign-up and manually provision the authorised owner/test staff. Require verified organisational email and enforce MFA directly or through an approved upstream connection.
3. Register exactly:

```text
https://<fixed-staging-host>/api/oauth/callback
```

4. Set `OIDC_ISSUER` to the exact Auth0 issuer including its trailing slash, plus `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_ALLOWED_DOMAIN` and the exact `OWNER_EMAIL` in protected Functions secrets.
5. Do not register wildcard or random deploy-preview callbacks. Test unauthorised-domain denial, owner bootstrap, sign-out, role revocation and staff deactivation before broader access.

### Cloudflare R2

1. Keep the bucket private and issue an object read/write token limited to the staging bucket.
2. Set `S3_ENDPOINT`, `S3_REGION=auto`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` and `S3_FORCE_PATH_STYLE=true` in protected Functions secrets.
3. Configure CORS only for the exact staging origin, `PUT`, and the required `Content-Type` header. Do not use `*`.
4. Test a harmless PNG through direct upload, metadata/signature verification, independent approval, protected retrieval and deletion. Supplied photographs do not prove consent; institutional publication still requires consent/provenance approval.

### Resend

1. Start with `EMAIL_TRANSPORT=disabled`; database persistence and retry records must work independently.
2. After sender/recipient approval, verify the sender or approved staging subdomain and set `EMAIL_TRANSPORT=resend`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `RESEND_API_KEY` and the notification recipients.
3. Do not change existing website DNS records. Add only explicitly approved sender-authentication records.
4. Submit a harmless contact form, read the restricted queue, invoke the scheduled retry through Netlify's authorised **Run now** control when required, and confirm actual receipt in the external inbox. Provider acceptance is not inbox-delivery proof.

## 6. Hosted acceptance evidence required

1. Record the real repository URL/commit, staging URL, Netlify deploy IDs and sanitised deployment logs.
2. Demonstrate both deployed functions, `/en`, `/fr`, `/fr/a-propos`, language switching, dynamic 404s, canonical/hreflang, sitemap, robots and structured data using the staging origin.
3. Run all 47 seeded redirects and compare all 50 public assets byte-for-byte; verify the exact logo SHA-256 `276aa845a2dc55776c943eece564072c1307c5267df59f1f07fc85af0fa1afc1`.
4. Log in through real Auth0 OIDC and demonstrate bilingual homepage editing through draft → internal review → independent approval → publication.
5. Publish and then remove a harmless bilingual test article; confirm author/independent-approver separation and high-risk publication controls.
6. Complete the harmless R2 photograph lifecycle and confirm redeployment does not duplicate or lose media.
7. Submit each public form, verify restricted queues, unsubscribe behaviour, validation, same-origin checks, honeypots and rate limits without sensitive survivor data.
8. Confirm actual external email receipt separately from database persistence and provider acceptance.
9. Redeploy the same commit without seeding and prove prior database and media records persist. Confirm populated-database seed refusal.
10. Export/restore the database and referenced media into another isolated namespace; perform a provider-native snapshot restore where supported. Never restore over production.
11. Review mobile performance, keyboard/accessibility checks, function duration, database connections/RUs, credits, logs, errors and throttling.
12. Update the production-readiness report with actual results and all remaining limitations. A successful build alone is not acceptance.

## 7. Production prohibition remains active

This staging work does not approve production cutover. Do not modify the existing production GitHub repository/branch, Netlify production site, database, DNS, `asmi-cameroun.org`, live content or existing data. Keep the current website operational until ASMI separately authorises a named release, cutover window, operator and rollback owner in writing.
