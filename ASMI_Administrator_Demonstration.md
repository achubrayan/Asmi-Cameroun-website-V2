# ASMI-Cameroun Version 2.1 — administrator demonstration

This guide maps each requested administrator operation to the workspace control and the verification actually performed. It does not claim a completed browser administrator login: browser verification stopped at the external Kimi staff-login boundary. Role-protected workflows were exercised through real authenticated tRPC callers, role records and the isolated database.

## 1. Login and access

**Staff path:** open `/admin`, continue to `/login`, use the authorised organisational OAuth identity and return to the workspace. No default/shared administrator password exists.

**Verified:** anonymous `/admin` redirected to `/login`; the staff-login screen was captured. Role denial, 12-hour application sessions, sign-out revocation, role-change revocation and deactivation passed automated/backend checks.

**Not completed:** a full external OAuth browser login and subsequent browser CMS interaction.

## 2. Homepage editing

**Staff path:** **Content & review → pages → home/accueil → Edit → Structured page sections**.

1. Edit the hero headline, body, CTA paths, approved image and focal position in English and French.
2. Reorder pillars or advocacy sections with **Move up/down**; use **Hide/Show** where appropriate.
3. Select **Save all sections as draft**.
4. Submit for review, obtain approval from a different authorised editor and publish with a super-admin because the homepage is high-risk.
5. Check `/en`, `/fr`, metadata and mobile cropping.

**Verified:** the homepage-section test edited/reordered sections, confirmed draft privacy and completed independent publication. Required bilingual safety slogans and the three equal pillars passed server-HTML and responsive visual checks.

## 3. Bilingual article publication

**Staff path:** **Content & review → news → New draft/Edit**.

1. Complete linked English/French titles, distinct slugs, summaries, body, category, image and alternative text.
2. Review the `EN + FR linked`/`Incomplete` indicator.
3. Save draft → in review → independent approval → publication.
4. Open both public routes and verify canonical, alternate-language and Article metadata.

**Verified:** a bilingual test article passed the independent workflow. A seeded published article returned HTTP 200 with canonical, hreflang, Open Graph and Article JSON-LD.

## 4. Programme editing

**Staff path:** **Content & review → programmes → Edit**.

Edit background, objectives, activities, target groups, indicators, verified results, responsible function, featured state, geography, timeline, budget and literal implementation status separately. Do not convert a proposal or target into an achieved result.

**Verified:** the programme test preserved distinct background/objectives/activities. Fresh seed verification retained three programmes under development and one proposed/seeking funding.

## 5. Authorised media

**Staff path:** **Media library**.

1. Upload an authorised JPEG, PNG, WebP or PDF up to 8 MB.
2. Supply provenance, usage permission, consent status, bilingual alternative text and withdrawal restrictions.
3. Have a different communications editor approve/publish it.
4. Reference the stable `/api/media/:id` path from the relevant page/content record and repeat content approval.

**Verified:** a real protected test object was uploaded, independently listed, approved, rendered and deleted. Signature/permission controls and stable public resolution are implemented. Photography consent still requires ASMI’s administrative verification.

## 6. Restricted form review

**Staff path:** **Review queues**, then the authorised contact/protection, volunteer, partnership, subscriber or pledge queue.

Review only the fields necessary for the operational task. Protection guidance contains no public case narrative. Do not move restricted details into public content or personal accounts.

**Verified:** public submissions persisted, cross-origin/invalid-consent/honeypot requests were rejected, restricted review and audit attribution passed, and unsubscribe was idempotent with hashed tokens.

## 7. Dataset publication

**Staff path:** **Content & review → datasets**.

1. Enter bilingual title/description/category, source, methodology/limitations and safe aggregation.
2. Supply only approved aggregate JSON—never identifiable case data.
3. Complete independent review/approval/publication.
4. Check the public chart, accessibility table, category filter, CSV and empty state.

**Verified:** an approved aggregate test dataset was published; positive cells below five were suppressed before public access. The server-side safety helper and safe export behaviour passed. No fabricated public dataset was retained.

## 8. Role and staff-access management

**Staff path:** **People & roles**.

Assign the least-privilege staff role only to an authorised identity. Deactivate departing staff promptly; self-deactivation is blocked. Role/access changes revoke earlier application sessions. Also revoke identity-provider access during an incident.

**Verified:** unprivileged administration was denied; role-change revocation, staff deactivation and self-deactivation protection passed.

## 9. Notifications and finance

**Notifications:** open **Notifications** to review transport, state, attempts and errors; process due retries after correcting configuration. `sent` means transport acceptance only. Mock tests do not send external email.

**Finance:** open **Review queues → pledges**, verify external evidence and record the finance decision. A public pledge remains outside confirmed totals until reconciliation.

**Verified:** mock acceptance, disabled-transport retry state, minimal protection alerts and pledge reconciliation passed. Real external email delivery was not tested. The migrated 107,000 FCFA aggregate remains labelled for authorised reconciliation.
