# ASMI staff administrator guide

## 1. Access, sessions and accountability

Open `/admin` and continue with the authorised organisational OAuth identity. There is no public registration, shared administrator password or default administrator account. The built-in administrator role and granular staff permission are separate.

Application sessions are limited to 12 hours. Sign-out, role/access changes and staff deactivation revoke earlier application sessions. A super-admin can deactivate another staff account but cannot deactivate their own account through the access control. Also revoke access at the identity provider during a departure or security incident.

Every administrative mutation records its actor, action, entity and time. Never share a session or approve content using another person’s identity. Browser verification in this delivery stopped at the external Kimi login boundary; the underlying role-protected workflows were tested through authenticated server-side callers.

## 2. Roles

| Permission | Intended responsibility |
| --- | --- |
| `super_admin` | Executive publishing authority, all staff functions, role/access administration and high-risk publication |
| `communications_editor` | Pages, news, resources, restricted communication queues, media upload and review |
| `programme_editor` | Programme records and authorised programme/engagement queues |
| `data_reviewer` | Aggregate public datasets and their editorial workflow |
| `finance_reviewer` | Pledge queue and evidence-based reconciliation |
| `auditor` | Read-only oversight of authorised queues, datasets and audit records |
| `staff` | Authenticated but no staff-workspace permission |

Use least privilege and separate author/reviewer identities. Only the authorised built-in administrator may change roles and staff access in **People & roles**.

## 3. Editorial workflow and translation completeness

Open **Content & review**, choose the entity and select **New draft** or **Edit**.

1. Complete English and French titles, language-specific slugs, summaries and body fields as applicable. The list shows linked `EN + FR` or `Incomplete`; this is an editorial completeness indicator, not an automatic translation-quality assessment.
2. Save as draft. Server validation applies even if a browser constraint is bypassed.
3. Select **in review** when ready.
4. A different authorised editor selects **approved**; the author cannot approve their own content.
5. An authorised publisher selects **published**. High-risk pages, settings, team, policy and collaboration records require super-admin publication after independent approval.
6. Use **archived** to withdraw content from active publication.

Saving an existing record creates a new draft, resets reviewer/approval ownership and clears publication timestamps. Do not assume the previous public version remains online while its replacement is reviewed.

Keep paired slugs stable after publication. Changing a slug changes the public URL and may require a reviewed database redirect.

## 4. Structured page sections and global settings

For pages, use **Structured page sections** beneath the main editor. Authorised editors can add, edit, reorder, hide, remove and publish supported section types without changing source code:

- `hero`: bilingual headline, body, image, focal position and local CTA paths;
- `rich_text`: safe plain-text title/body content;
- `pillars`: the three equally visible institutional pillars;
- `cta`: local action links;
- `image`: approved local or managed media with bilingual alternative text;
- `links`: reviewed local navigation/action lists.

Use `/en/...` or `/fr/...` links and `/assets/...` or `/api/media/...` images only. Text is escaped; raw HTML, scripts and arbitrary external embeds are not injected. Saving sections returns the parent page to draft and clears approval. Repeat independent review/publication before changes appear.

Use **settings** for published contact details, footer text, approved HTTPS social links, navigation overrides and default SEO text. A setting saves to `draftValueText`; its public value does not change until independent approval and executive publication. Keep `publicVisible` disabled for anything not intended for the browser.

Homepage hero, pillars, advocacy section and CTAs are seeded as editable blocks. The required slogans must remain prominent:

- “Safer decisions. Stronger protection. Evidence with dignity.”
- “Check Before You Pay. Check Before You Travel.”
- “Vérifiez avant de payer. Vérifiez avant de voyager.”

Keep Data Sentinel cross-cutting and retain Evidence-Based Advocacy as the third pillar. Conference attendance must not be rewritten as Africa CDC/African Union partnership, endorsement, accreditation or funding.

## 5. Programmes, news, events, research and governance

The workspace supports pages, news, programmes, resources, datasets, events, research, team profiles, policies and collaboration records.

- **Programmes:** edit background, objectives, activities, target groups, public indicators, verified results, responsible function, featured state, geography, timeline, proposed budget and implementation status separately. A target is not a verified result.
- **News:** maintain bilingual category/body, local or approved image path and meaningful alternative text. Featured news is an editorial selection, not evidence of impact.
- **Events/research:** distinguish completed events, current work, drafts and proposed research. Do not turn attendance or exploratory work into a partnership or published finding.
- **Team/governance:** preserve statutory versus operational distinctions and publish only approved biographies.
- **Policies/collaborations:** legal and relationship claims require the enhanced approval workflow. An enquiry is not a partnership.
- **Resources:** maintain bilingual guidance, category, references and managed PDF path.

Programme statuses are literal: concept, under development, proposed/seeking funding, approved pilot, active, completed, suspended or archived. Do not change campaign targets or budgets without approved sources.

## 6. Data Sentinel and public datasets

Never enter identifiable survivor records, personal contacts, exact protected locations, case narratives, medical details, immigration records or unsafe small-cell statistics into a public dataset.

Every dataset requires bilingual title/description, approved category labels, truthful source, methodology/limitations, safe aggregation level, structured aggregate JSON and independent review. Structural example only—not evidence:

```json
{
  "label": "Approved aggregate indicator",
  "unit": "approved unit",
  "points": [
    { "label": "Safe region-level category", "value": 0 }
  ]
}
```

The public dashboard exposes approved-category filtering and CSV export only after publication. The server removes positive values below five before the chart, accessibility table or CSV receives them. Zero values remain possible where methodologically appropriate. This suppression does not replace human re-identification, source and methodology review.

If no dataset is approved—or every positive cell is suppressed—the dashboard stays honestly empty. Never use synthetic values to make it look active. Research drafts and exploratory observations are not public findings.

## 7. Media library and authorised replacement

Open **Media library** to upload JPEG, PNG, WebP or PDF files up to 8 MB. Supply source/authorship, usage permission, consent status, bilingual alternative text where applicable, and restrictions/withdrawal conditions.

Uploads enter protected storage as restricted drafts. File signatures are checked. A different communications editor must approve an uploader’s media before publication. Public files resolve through stable `/api/media/:id` paths only after approval; signed storage URLs expire and must never be pasted into content.

To replace a homepage, programme, news, event, research or portrait image:

1. Upload the authorised original with complete metadata.
2. Obtain independent media approval/publication.
3. Use its managed path in the relevant content field or page section, set focal position/alternative text and repeat content approval.
4. Check desktop/tablet/mobile cropping, performance and the French equivalent.

Only the owner or a super-admin may delete media. Object deletion precedes record deletion so a storage failure is not reported as success. Never upload survivor imagery, identity documents, sensitive case files, unlicensed photographs or generated images presented as real ASMI people/activities. The supplied official logo must not be replaced or regenerated through this workflow.

## 8. Restricted review queues

Open **Review queues** and expand a record only for an authorised operational purpose. Do not copy queue information into public articles, donor lists, spreadsheets or personal messaging accounts.

- **Contacts/protection guidance:** the protection workflow stores minimal contact information and a fixed statement confirming no case details were collected. Use an approved confidential safeguarding channel afterward; this website is not an emergency or case-management service.
- **Volunteers:** an expression of interest does not create staff access or confirm deployment.
- **Partnerships:** discussions do not create a public partner, funder, logo, endorsement or implementing relationship.
- **Subscribers:** subscription state is operational only. Private unsubscribe tokens are random; only hashes are stored in subscriber records.
- **Pledges:** restricted to authorised finance/oversight roles. A pledge is not money received.

Use review statuses accurately. Follow ASMI’s approved retention schedule once adopted; automatic deletion is not currently scheduled.

## 9. Finance reconciliation

Only a finance reviewer may record a pledge decision:

1. Open **Review queues → pledges** and expand the record.
2. Verify approved source evidence outside the public website.
3. Choose confirmed, cancelled or rejected.
4. For confirmation, enter the actual confirmed amount and a meaningful reconciliation evidence note.
5. Submit and confirm the audit entry.

New public pledges always start as `pledged` and do not increase confirmed totals. There is no card/mobile-money checkout, automated receipt or claim that a pledge has been collected. The seeded 107,000 FCFA aggregate remains labelled for authorised reconciliation; do not invent individual donors or transactions.

## 10. Notifications and failures

A successful public response means the database accepted the submission. It does not prove email delivery. Open **Notifications** to review recipient, transport, state, attempts, last error and provider reference; message bodies and private tokens are not exposed in the queue table.

- `pending` / `retry_scheduled`: awaiting transport or a bounded retry;
- `sent`: accepted by the configured transport, **not** proven inbox delivery;
- `failed`: retry limit reached or terminal operational failure;
- `mock`: local acceptance test only; no external email was sent.

Use **Process due retries** for manual operational review or **Retry** after correcting configuration. Production also checks due records every 60 seconds. Alerts contain only kind, numeric reference and secure review link; protection alerts contain no name, message or case narrative.

Database persistence remains independent of email. If transport is disabled/unconfigured, monitor restricted queues directly and investigate the recorded error. No real external SMTP/Resend delivery was tested in this delivery.

## 11. People, audit and incidents

In **People & roles**, confirm each account is currently authorised. Review roles after changes, departures or incidents. Role/access changes revoke earlier sessions. In **Audit log**, review edits, workflow transitions, submission reviews, media publication/deletion, role/access changes and finance decisions. Audit access is read-only.

For content withdrawal or an incident:

1. Unpublish media or archive/unpublish affected content through the authorised workflow.
2. Revoke staff access where necessary and preserve relevant audit/source evidence.
3. Notify the responsible executive and data-protection/safeguarding authority through approved internal channels.
4. Assess caches, signed URLs, search indexes, outbound notifications and backups.
5. Correct the source and repeat independent approval before republication.
6. Record required retention/deletion action under ASMI’s approved policy.

For immediate danger, use competent local emergency/protection channels. The website is not an emergency service.

## 12. Routine checklist

### Daily or each working session

- Review contact/protection, volunteer, partnership, subscriber and pledge queues according to role.
- Review failed/retrying notifications and unexpected server/audit activity.

### Before every publication

- Verify both languages, translation completeness, sources, statuses, dates, links, metadata, image permissions and alternative text.
- Confirm concepts, proposals, active work, targets and verified results are not blurred.
- Confirm independent approval and enhanced publication where required.
- Check public route, French equivalent, metadata, mobile framing and safe empty states after release.

### Weekly and before releases

- Review user roles, deactivated staff and unexpected audit entries.
- Reconcile pledge totals with authorised finance evidence.
- Check redirects, PDFs, gallery images, forms, dataset suppression and public empty states.
- Confirm backup/export ownership and schedule the still-required isolated restoration drill.
