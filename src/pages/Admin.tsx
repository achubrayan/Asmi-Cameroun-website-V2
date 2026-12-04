import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Activity, ArrowLeft, Check, ChevronRight, Database, FileText, Image, LayoutDashboard, LockKeyhole, LogOut, Mail, Menu, Plus, Save, ShieldCheck, Trash2, Upload, Users, X } from "lucide-react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, OfficialLogo } from "@/components/UI";

type Tab = "overview" | "content" | "submissions" | "media" | "notifications" | "people" | "audit";
type Entity = "pages" | "news" | "programmes" | "resources" | "datasets" | "events" | "research" | "team" | "policies" | "collaborations" | "settings";
type SubmissionKind = "contacts" | "volunteers" | "partnerships" | "pledges" | "subscribers";
type AdminRow = Record<string, unknown>;

const text = (row: AdminRow, key: string) => typeof row[key] === "string" ? String(row[key]) : row[key] == null ? "" : String(row[key]);
const number = (row: AdminRow, key: string) => typeof row[key] === "number" ? Number(row[key]) : 0;
const bool = (row: AdminRow, key: string) => row[key] === true;

function AdminField({ label, name, defaultValue = "", required = false, textarea = false, type = "text", hint }: { label: string; name: string; defaultValue?: string | number; required?: boolean; textarea?: boolean; type?: string; hint?: string }) {
  return <label className="admin-field"><span>{label}</span>{textarea ? <textarea name={name} defaultValue={defaultValue} required={required} rows={5} /> : <input name={name} type={type} defaultValue={defaultValue} required={required} step={type === "number" ? 1 : undefined} />}{hint && <small>{hint}</small>}</label>;
}

function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <div className={`admin-notice ${error ? "admin-notice-error" : ""}`} role={error ? "alert" : "status"}>{children}</div>;
}

function Overview({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const query = trpc.admin.overview.useQuery(undefined, { retry: false });
  if (query.isLoading) return <div className="admin-loading">Loading authorised workspace…</div>;
  if (query.isError) return <Notice error>{query.error.message}</Notice>;
  const data = query.data;
  if (!data) return null;
  const cards: Array<[string, number, Tab]> = [
    ["Published records", data.pages + data.news + data.programmes, "content"],
    ["Content awaiting review", data.pendingContent, "content" as Tab],
    ["New contact enquiries", data.newContacts, "submissions" as Tab],
    ["New volunteer interests", data.newVolunteers, "submissions" as Tab],
    ["New collaboration enquiries", data.newPartnerships, "submissions" as Tab],
    ["Pledges awaiting reconciliation", data.openPledges, "submissions" as Tab],
  ];
  return <><div className="admin-title"><p className="eyebrow">Operational overview</p><h1>Good governance is visible in the workflow.</h1><p>Every new edit returns to draft. Approval is separated from authorship, and publication leaves an audit record.</p></div><div className="admin-metric-grid">{cards.map(([label, value, tab]) => <button key={String(label)} type="button" onClick={() => onNavigate(tab)}><span>{label}</span><strong>{value}</strong><ChevronRight /></button>)}</div><div className="admin-guidance"><ShieldCheck /><div><h2>Publication safeguards</h2><ul><li>Public forms collect no survivor case narrative or identity documents.</li><li>Public datasets require source, methodology and safe aggregation.</li><li>A pledge is not a confirmed contribution until authorised reconciliation.</li><li>High-risk institutional pages require super-admin publication.</li></ul></div></div></>;
}

function WorkflowButtons({ entity, row, onDone }: { entity: Entity; row: AdminRow; onDone: () => void }) {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const mutation = trpc.admin.setStatus.useMutation({ onSuccess: () => { setMessage("Workflow state updated and audited."); void utils.admin.list.invalidate({ entity }); onDone(); }, onError: (error) => setMessage(error.message) });
  const status = text(row, "status");
  const id = number(row, "id");
  const change = (next: "draft" | "in_review" | "approved" | "published" | "archived") => mutation.mutate({ entity, id, status: next });
  return <div className="workflow-controls"><div>{(["in_review", "approved", "published", "archived"] as const).map((next) => <button key={next} type="button" disabled={mutation.isPending || status === next} onClick={() => change(next)}>{next.replace("_", " ")}</button>)}</div>{message && <p role="status">{message}</p>}</div>;
}

function PageBlocksEditor({ row }: { row: AdminRow }) {
  const utils = trpc.useUtils();
  const initial = ((row.blocks as AdminRow[] | undefined) ?? []).map((block) => ({ ...block, configEn: JSON.stringify(block.configEn ?? {}, null, 2), configFr: JSON.stringify(block.configFr ?? {}, null, 2) }));
  const [blocks, setBlocks] = useState<AdminRow[]>(initial);
  const [message, setMessage] = useState("");
  const save = trpc.admin.saveBlocks.useMutation({
    onSuccess: () => { setMessage("Sections saved as a new page draft. Review and approval are required before publication."); void utils.admin.list.invalidate({ entity: "pages" }); },
    onError: (error) => setMessage(error.message),
  });
  const update = (index: number, key: string, value: unknown) => setBlocks((current) => current.map((block, position) => position === index ? { ...block, [key]: value } : block));
  const move = (index: number, direction: -1 | 1) => setBlocks((current) => {
    const target = index + direction;
    if (target < 0 || target >= current.length) return current;
    const next = [...current]; [next[index], next[target]] = [next[target], next[index]];
    return next.map((block, position) => ({ ...block, sortOrder: position }));
  });
  const submit = () => {
    try {
      save.mutate({ pageId: number(row, "id"), blocks: blocks.map((block, index) => ({
        blockKey: text(block, "blockKey"), blockType: text(block, "blockType") as "hero" | "rich_text" | "pillars" | "cta" | "image" | "links",
        sortOrder: index, visible: bool(block, "visible"), configEn: JSON.parse(text(block, "configEn")), configFr: JSON.parse(text(block, "configFr")),
      })) });
    } catch { setMessage("Each section requires valid English and French JSON configuration."); }
  };
  return <section className="block-composer"><h3>Structured page sections</h3><p>Add, reorder, hide or replace approved content without changing the public layout code. Text is escaped; use local links and approved media paths.</p>
    {blocks.map((block, index) => <article key={`${text(block, "blockKey")}-${index}`} className="block-card"><div className="block-card-top"><strong>{index + 1}. {text(block, "blockKey")}</strong><div><button type="button" onClick={() => move(index, -1)} disabled={index === 0}>↑ Move up</button><button type="button" onClick={() => move(index, 1)} disabled={index === blocks.length - 1}>↓ Move down</button><button type="button" onClick={() => update(index, "visible", !bool(block, "visible"))}>{bool(block, "visible") ? "Hide" : "Show"}</button><button type="button" onClick={() => setBlocks((current) => current.filter((_, position) => position !== index))}>Remove</button></div></div>
      <div className="admin-form-grid"><label className="admin-field"><span>Unique section key</span><input value={text(block, "blockKey")} onChange={(event) => update(index, "blockKey", event.target.value)} required /></label><label className="admin-field"><span>Section type</span><select value={text(block, "blockType")} onChange={(event) => update(index, "blockType", event.target.value)}>{["hero", "rich_text", "pillars", "cta", "image", "links"].map((type) => <option key={type}>{type}</option>)}</select></label></div>
      <div className="admin-form-grid"><label className="admin-field"><span>English structured content</span><textarea rows={9} value={text(block, "configEn")} onChange={(event) => update(index, "configEn", event.target.value)} /></label><label className="admin-field"><span>Contenu structuré français</span><textarea rows={9} value={text(block, "configFr")} onChange={(event) => update(index, "configFr", event.target.value)} /></label></div>
    </article>)}
    <button type="button" onClick={() => setBlocks((current) => [...current, { blockKey: `section-${Date.now()}`, blockType: "rich_text", visible: true, configEn: '{\n  "title": "New section",\n  "body": "Draft content"\n}', configFr: '{\n  "title": "Nouvelle section",\n  "body": "Contenu provisoire"\n}' }])}><Plus size={16} />Add section</button>
    <button className="admin-primary" type="button" disabled={save.isPending} onClick={submit}><Save size={16} />Save all sections as draft</button>{message && <Notice error={!message.startsWith("Sections saved")}>{message}</Notice>}
  </section>;
}

function ContentEditor({ entity, row, onClose }: { entity: Entity; row: AdminRow | null; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const success = { onSuccess: () => { setMessage("Draft saved. It must enter review before approval and publication."); void utils.admin.list.invalidate({ entity }); }, onError: (error: { message: string }) => setMessage(error.message) };
  const pageSave = trpc.admin.savePage.useMutation(success);
  const newsSave = trpc.admin.saveNews.useMutation(success);
  const programmeSave = trpc.admin.saveProgramme.useMutation(success);
  const resourceSave = trpc.admin.saveResource.useMutation(success);
  const datasetSave = trpc.admin.saveDataset.useMutation(success);
  const isNew = !row;
  const current = row ?? {};
  const pending = pageSave.isPending || newsSave.isPending || programmeSave.isPending || resourceSave.isPending || datasetSave.isPending;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "");
    const id = number(current, "id") || undefined;
    const base = { id, slugEn: value("slugEn"), slugFr: value("slugFr"), titleEn: value("titleEn"), titleFr: value("titleFr"), summaryEn: value("summaryEn"), summaryFr: value("summaryFr"), bodyEn: value("bodyEn"), bodyFr: value("bodyFr") };
    setMessage("");
    try {
      if (entity === "pages") pageSave.mutate({ ...base, highRisk: data.get("highRisk") === "on" });
      if (entity === "news") newsSave.mutate({ ...base, categoryEn: value("categoryEn"), categoryFr: value("categoryFr"), imagePath: value("imagePath"), imageAltEn: value("imageAltEn"), imageAltFr: value("imageAltFr"), featured: data.get("featured") === "on" });
      if (entity === "programmes") programmeSave.mutate({ ...base, implementationStatus: value("implementationStatus") as "concept" | "under_development" | "proposed_seeking_funding" | "approved_pilot" | "active" | "completed" | "suspended" | "archived", pillar: value("pillar") as "prevention" | "protection" | "advocacy" | "cross_cutting", geographyEn: value("geographyEn"), geographyFr: value("geographyFr"), timelineEn: value("timelineEn"), timelineFr: value("timelineFr"), objectivesEn: value("objectivesEn"), objectivesFr: value("objectivesFr"), activitiesEn: value("activitiesEn"), activitiesFr: value("activitiesFr"), targetGroupEn: value("targetGroupEn"), targetGroupFr: value("targetGroupFr"), publicIndicatorsEn: value("publicIndicatorsEn"), publicIndicatorsFr: value("publicIndicatorsFr"), verifiedResultsEn: value("verifiedResultsEn"), verifiedResultsFr: value("verifiedResultsFr"), responsibleFunctionEn: value("responsibleFunctionEn"), responsibleFunctionFr: value("responsibleFunctionFr"), featured: data.get("featured") === "on", budgetFcfa: value("budgetFcfa") ? Number(value("budgetFcfa")) : undefined });
      if (entity === "resources") resourceSave.mutate({ ...base, categoryEn: value("categoryEn"), categoryFr: value("categoryFr"), referencesText: value("referencesText"), downloadPath: value("downloadPath") });
      if (entity === "datasets") datasetSave.mutate({ id, titleEn: value("titleEn"), titleFr: value("titleFr"), descriptionEn: value("summaryEn"), descriptionFr: value("summaryFr"), sourceLabel: value("sourceLabel"), methodology: value("methodology"), aggregationLevel: value("aggregationLevel"), categoryEn: value("categoryEn"), categoryFr: value("categoryFr"), data: JSON.parse(value("data")) });
    } catch {
      setMessage("Dataset JSON is invalid. Use the documented label, unit and points structure.");
    }
  };
  return <div className="admin-editor-wrap"><button className="admin-close" type="button" onClick={onClose} aria-label="Close editor"><X /></button><form className="admin-editor" onSubmit={submit} key={`${entity}-${number(current, "id") || "new"}`}>
    <p className="eyebrow">{isNew ? "New draft" : `Record #${number(current, "id")}`}</p><h2>{entity === "datasets" ? "Reviewed aggregate dataset" : `Bilingual ${entity.slice(0, -1)} editor`}</h2><p>All fields are server-validated. Saving replaces the current editorial state with a new draft.</p>
    {entity !== "datasets" && <div className="admin-form-grid"><AdminField label="English slug" name="slugEn" defaultValue={text(current, "slugEn")} required /><AdminField label="French slug" name="slugFr" defaultValue={text(current, "slugFr")} required /></div>}
    <div className="admin-form-grid"><AdminField label="English title" name="titleEn" defaultValue={text(current, "titleEn")} required /><AdminField label="Titre français" name="titleFr" defaultValue={text(current, "titleFr")} required /></div>
    <AdminField label={entity === "datasets" ? "English description" : "English summary"} name="summaryEn" defaultValue={entity === "datasets" ? text(current, "descriptionEn") : text(current, "summaryEn")} required textarea />
    <AdminField label={entity === "datasets" ? "Description française" : "Résumé français"} name="summaryFr" defaultValue={entity === "datasets" ? text(current, "descriptionFr") : text(current, "summaryFr")} required textarea />
    {entity !== "datasets" && <><AdminField label="English body / background" name="bodyEn" defaultValue={text(current, entity === "programmes" ? "backgroundEn" : "bodyEn")} textarea /><AdminField label="Corps français / contexte" name="bodyFr" defaultValue={text(current, entity === "programmes" ? "backgroundFr" : "bodyFr")} textarea /></>}
    {(entity === "news" || entity === "resources") && <div className="admin-form-grid"><AdminField label="English category" name="categoryEn" defaultValue={text(current, "categoryEn")} required /><AdminField label="Catégorie française" name="categoryFr" defaultValue={text(current, "categoryFr")} required /></div>}
    {entity === "news" && <><AdminField label="Existing image path" name="imagePath" defaultValue={text(current, "imagePath")} hint="Only approved local /assets/ paths or authorised media paths." /><div className="admin-form-grid"><AdminField label="English image alt text" name="imageAltEn" defaultValue={text(current, "imageAltEn")} /><AdminField label="Texte alternatif français" name="imageAltFr" defaultValue={text(current, "imageAltFr")} /></div><label className="consent-row"><input name="featured" type="checkbox" defaultChecked={bool(current, "featured")} /><span>Feature this article on the homepage after publication.</span></label></>}
    {entity === "resources" && <><AdminField label="Approved download path" name="downloadPath" defaultValue={text(current, "downloadPath")} hint="Use an existing /assets/ document or approved /api/media/{id} path." /><AdminField label="References and review notes" name="referencesText" defaultValue={text(current, "referencesText")} textarea /></>}
    {entity === "pages" && <label className="consent-row"><input name="highRisk" type="checkbox" defaultChecked={bool(current, "highRisk")} /><span>High-risk page: only a super-admin may publish after approval.</span></label>}
    {entity === "programmes" && <><div className="admin-form-grid"><label className="admin-field"><span>Implementation status</span><select name="implementationStatus" defaultValue={text(current, "implementationStatus") || "concept"}>{["concept", "under_development", "proposed_seeking_funding", "approved_pilot", "active", "completed", "suspended", "archived"].map((status) => <option key={status}>{status}</option>)}</select></label><label className="admin-field"><span>Strategic pillar</span><select name="pillar" defaultValue={text(current, "pillar") || "prevention"}>{["prevention", "protection", "advocacy", "cross_cutting"].map((pillar) => <option key={pillar}>{pillar}</option>)}</select></label></div><div className="admin-form-grid"><AdminField label="English geography" name="geographyEn" defaultValue={text(current, "geographyEn")} /><AdminField label="Géographie française" name="geographyFr" defaultValue={text(current, "geographyFr")} /><AdminField label="English timeline" name="timelineEn" defaultValue={text(current, "timelineEn")} /><AdminField label="Calendrier français" name="timelineFr" defaultValue={text(current, "timelineFr")} /><AdminField label="Proposed budget FCFA" name="budgetFcfa" type="number" defaultValue={number(current, "budgetFcfa") || ""} /></div><Notice>Budget edits are not automatically approved for public display. Use the controlled production review to approve financial figures.</Notice><div className="admin-form-grid"><AdminField label="English objectives" name="objectivesEn" defaultValue={text(current, "objectivesEn")} textarea /><AdminField label="Objectifs français" name="objectivesFr" defaultValue={text(current, "objectivesFr")} textarea /><AdminField label="English activities" name="activitiesEn" defaultValue={text(current, "activitiesEn")} textarea /><AdminField label="Activités françaises" name="activitiesFr" defaultValue={text(current, "activitiesFr")} textarea /><AdminField label="English target group" name="targetGroupEn" defaultValue={text(current, "targetGroupEn")} textarea /><AdminField label="Groupe cible français" name="targetGroupFr" defaultValue={text(current, "targetGroupFr")} textarea /><AdminField label="Proposed indicators EN" name="publicIndicatorsEn" defaultValue={text(current, "publicIndicatorsEn")} textarea /><AdminField label="Indicateurs proposés FR" name="publicIndicatorsFr" defaultValue={text(current, "publicIndicatorsFr")} textarea /><AdminField label="Verified results EN (leave empty if none)" name="verifiedResultsEn" defaultValue={text(current, "verifiedResultsEn")} textarea /><AdminField label="Résultats vérifiés FR" name="verifiedResultsFr" defaultValue={text(current, "verifiedResultsFr")} textarea /><AdminField label="Responsible function EN" name="responsibleFunctionEn" defaultValue={text(current, "responsibleFunctionEn")} /><AdminField label="Fonction responsable FR" name="responsibleFunctionFr" defaultValue={text(current, "responsibleFunctionFr")} /></div><label className="consent-row"><input name="featured" type="checkbox" defaultChecked={bool(current, "featured")} /><span>Feature this programme after publication.</span></label></>}
    {entity === "datasets" && <><div className="admin-form-grid"><AdminField label="English approved category" name="categoryEn" defaultValue={text(current, "categoryEn") || "Approved evidence"} required /><AdminField label="Catégorie française approuvée" name="categoryFr" defaultValue={text(current, "categoryFr") || "Données approuvées"} required /></div><AdminField label="Source label" name="sourceLabel" defaultValue={text(current, "sourceLabel")} required /><AdminField label="Safe aggregation level" name="aggregationLevel" defaultValue={text(current, "aggregationLevel")} required /><AdminField label="Methodology and limitations" name="methodology" defaultValue={text(current, "methodology")} required textarea /><AdminField label="Aggregate JSON" name="data" defaultValue={text(current, "dataJson") || '{"label":"Approved indicator","unit":"people","points":[{"label":"Region-level aggregate","value":0}]}'} required textarea hint="Only reviewed, non-identifying aggregates. Unsafe small cells must not be entered." /></>}
    {message && <Notice error={message !== "Draft saved. It must enter review before approval and publication."}>{message}</Notice>}
    <button className="admin-primary" type="submit" disabled={pending}><Save size={17} />{pending ? "Saving…" : "Save as draft"}</button>
  </form>{entity === "pages" && row && <PageBlocksEditor key={number(row, "id")} row={row} />}{row && <WorkflowButtons entity={entity} row={row} onDone={() => void utils.admin.overview.invalidate()} />}</div>;
}

type InstitutionalEntity = "events" | "research" | "team" | "policies" | "collaborations";

function InstitutionalEditor({ entity, row, onClose }: { entity: InstitutionalEntity; row: AdminRow | null; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const current = row ?? {};
  const save = trpc.admin.saveInstitutional.useMutation({ onSuccess: () => { setMessage("Draft saved with previous approval cleared."); void utils.admin.list.invalidate({ entity }); }, onError: (error) => setMessage(error.message) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget); const value = (key: string) => String(data.get(key) ?? ""); const id = number(current, "id") || undefined;
    try {
      if (entity === "events") save.mutate({ entity, id, slugEn: value("slugEn"), slugFr: value("slugFr"), titleEn: value("titleEn"), titleFr: value("titleFr"), summaryEn: value("descriptionEn"), summaryFr: value("descriptionFr"), descriptionEn: value("descriptionEn"), descriptionFr: value("descriptionFr"), locationEn: value("locationEn"), locationFr: value("locationFr"), startsAt: new Date(value("startsAt")).toISOString(), endsAt: value("endsAt") ? new Date(value("endsAt")).toISOString() : undefined, eventStatus: value("eventStatus") as "upcoming" | "completed" | "postponed" | "cancelled" });
      if (entity === "research") save.mutate({ entity, id, slugEn: value("slugEn"), slugFr: value("slugFr"), titleEn: value("titleEn"), titleFr: value("titleFr"), summaryEn: value("summaryEn"), summaryFr: value("summaryFr"), methodologyEn: value("methodologyEn"), methodologyFr: value("methodologyFr"), sourceLabel: value("sourceLabel"), downloadPath: value("downloadPath") });
      if (entity === "team") save.mutate({ entity, id, fullName: value("fullName"), statutoryRoleEn: value("statutoryRoleEn"), statutoryRoleFr: value("statutoryRoleFr"), operationalRoleEn: value("operationalRoleEn"), operationalRoleFr: value("operationalRoleFr"), biographyEn: value("biographyEn"), biographyFr: value("biographyFr"), expertiseEn: value("expertiseEn"), expertiseFr: value("expertiseFr"), photoPath: value("photoPath"), sortOrder: Number(value("sortOrder")) || 0 });
      if (entity === "policies") save.mutate({ entity, id, titleEn: value("titleEn"), titleFr: value("titleFr"), version: value("version"), filePath: value("filePath"), approvedAt: value("approvedAt") ? new Date(value("approvedAt")).toISOString() : undefined });
      if (entity === "collaborations") save.mutate({ entity, id, organisationName: value("organisationName"), relationshipStage: value("relationshipStage") as "contacted" | "exploratory_discussion" | "letter_of_intent" | "informal_collaboration" | "formal_mou" | "confirmed_funded_partnership" | "implementing_partnership", publicNotesEn: value("publicNotesEn"), publicNotesFr: value("publicNotesFr"), verified: data.get("verified") === "on", displayPublic: data.get("displayPublic") === "on", logoApproved: data.get("logoApproved") === "on" });
    } catch { setMessage("Check required dates and fields before saving."); }
  };
  return <div className="admin-editor-wrap"><button className="admin-close" type="button" onClick={onClose} aria-label="Close editor"><X /></button><form className="admin-editor" onSubmit={submit}><p className="eyebrow">Independent editorial control</p><h2>{entity} draft</h2><p>Publication remains subject to internal review and independent approval. Governance, team and collaboration publication requires a super-admin.</p>
    {(entity === "events" || entity === "research") && <><div className="admin-form-grid"><AdminField label="English slug" name="slugEn" defaultValue={text(current, "slugEn")} required /><AdminField label="French slug" name="slugFr" defaultValue={text(current, "slugFr")} required /></div><div className="admin-form-grid"><AdminField label="English title" name="titleEn" defaultValue={text(current, "titleEn")} required /><AdminField label="Titre français" name="titleFr" defaultValue={text(current, "titleFr")} required /></div></>}
    {entity === "events" && <><div className="admin-form-grid"><AdminField label="English description" name="descriptionEn" defaultValue={text(current, "descriptionEn")} required textarea /><AdminField label="Description française" name="descriptionFr" defaultValue={text(current, "descriptionFr")} required textarea /><AdminField label="English location" name="locationEn" defaultValue={text(current, "locationEn")} /><AdminField label="Lieu français" name="locationFr" defaultValue={text(current, "locationFr")} /><AdminField label="Starts at" name="startsAt" type="datetime-local" defaultValue={text(current, "startsAt") ? new Date(text(current, "startsAt")).toISOString().slice(0, 16) : ""} required /><AdminField label="Ends at" name="endsAt" type="datetime-local" defaultValue={text(current, "endsAt") ? new Date(text(current, "endsAt")).toISOString().slice(0, 16) : ""} /></div><label className="admin-field"><span>Event status</span><select name="eventStatus" defaultValue={text(current, "eventStatus") || "upcoming"}>{["upcoming", "completed", "postponed", "cancelled"].map((status) => <option key={status}>{status}</option>)}</select></label></>}
    {entity === "research" && <><div className="admin-form-grid"><AdminField label="English abstract" name="summaryEn" defaultValue={text(current, "abstractEn")} required textarea /><AdminField label="Résumé français" name="summaryFr" defaultValue={text(current, "abstractFr")} required textarea /><AdminField label="Methodology EN" name="methodologyEn" defaultValue={text(current, "methodologyEn")} textarea /><AdminField label="Méthodologie FR" name="methodologyFr" defaultValue={text(current, "methodologyFr")} textarea /></div><AdminField label="Source label" name="sourceLabel" defaultValue={text(current, "sourceLabel")} required /><AdminField label="Approved download path" name="downloadPath" defaultValue={text(current, "downloadPath")} /></>}
    {entity === "team" && <><AdminField label="Full name" name="fullName" defaultValue={text(current, "fullName")} required /><div className="admin-form-grid"><AdminField label="Statutory role EN" name="statutoryRoleEn" defaultValue={text(current, "statutoryRoleEn")} /><AdminField label="Rôle statutaire FR" name="statutoryRoleFr" defaultValue={text(current, "statutoryRoleFr")} /><AdminField label="Operational role EN" name="operationalRoleEn" defaultValue={text(current, "operationalRoleEn")} /><AdminField label="Rôle opérationnel FR" name="operationalRoleFr" defaultValue={text(current, "operationalRoleFr")} /><AdminField label="Approved biography EN" name="biographyEn" defaultValue={text(current, "biographyEn")} textarea /><AdminField label="Biographie approuvée FR" name="biographyFr" defaultValue={text(current, "biographyFr")} textarea /><AdminField label="Expertise EN" name="expertiseEn" defaultValue={text(current, "expertiseEn")} textarea /><AdminField label="Expertise FR" name="expertiseFr" defaultValue={text(current, "expertiseFr")} textarea /><AdminField label="Approved portrait path" name="photoPath" defaultValue={text(current, "photoPath")} /><AdminField label="Display order" name="sortOrder" type="number" defaultValue={number(current, "sortOrder")} /></div><Notice>Do not invent biographies or titles. Saving a portrait edit removes public approval until independent publication.</Notice></>}
    {entity === "policies" && <><div className="admin-form-grid"><AdminField label="English title" name="titleEn" defaultValue={text(current, "titleEn")} required /><AdminField label="Titre français" name="titleFr" defaultValue={text(current, "titleFr")} required /><AdminField label="Version / reference" name="version" defaultValue={text(current, "version")} required /><AdminField label="Approval date" name="approvedAt" type="datetime-local" defaultValue={text(current, "approvedAt") ? new Date(text(current, "approvedAt")).toISOString().slice(0, 16) : ""} /></div><AdminField label="Approved PDF path" name="filePath" defaultValue={text(current, "filePath")} required /><Notice>Legal and policy wording still requires ASMI’s authorised institutional approval.</Notice></>}
    {entity === "collaborations" && <><AdminField label="Organisation name" name="organisationName" defaultValue={text(current, "organisationName")} required /><label className="admin-field"><span>Relationship stage</span><select name="relationshipStage" defaultValue={text(current, "relationshipStage") || "contacted"}>{["contacted", "exploratory_discussion", "letter_of_intent", "informal_collaboration", "formal_mou", "confirmed_funded_partnership", "implementing_partnership"].map((stage) => <option key={stage}>{stage}</option>)}</select></label><div className="admin-form-grid"><AdminField label="Public note EN" name="publicNotesEn" defaultValue={text(current, "publicNotesEn")} textarea /><AdminField label="Note publique FR" name="publicNotesFr" defaultValue={text(current, "publicNotesFr")} textarea /></div>{[["verified", "Evidence reviewed"], ["displayPublic", "Approved for public display after workflow"], ["logoApproved", "Logo use authorised"]].map(([key, label]) => <label className="consent-row" key={key}><input name={key} type="checkbox" defaultChecked={bool(current, key)} /><span>{label}</span></label>)}<Notice>Conference attendance, discussion or a letter of intent is not a funded or implementing partnership.</Notice></>}
    {message && <Notice error={!message.startsWith("Draft saved")}>{message}</Notice>}<button className="admin-primary" disabled={save.isPending}><Save size={16} />Save as draft</button>
  </form>{row && <WorkflowButtons entity={entity} row={row} onDone={() => void utils.admin.overview.invalidate()} />}</div>;
}

function SettingEditor({ row, onClose }: { row: AdminRow | null; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const save = trpc.admin.saveSetting.useMutation({ onSuccess: () => { setMessage("Draft setting saved. The public value remains unchanged until review and executive publication."); void utils.admin.list.invalidate({ entity: "settings" }); }, onError: (error) => setMessage(error.message) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    save.mutate({ id: row ? number(row, "id") : undefined, settingKey: String(data.get("settingKey")) as "contact_email", value: String(data.get("value") ?? "") });
  };
  const keys = ["contact_email", "contact_phone", "whatsapp_number", "address_en", "address_fr", "footer_en", "footer_fr", "social_links", "navigation_en", "navigation_fr", "default_seo_title_en", "default_seo_title_fr", "default_seo_description_en", "default_seo_description_fr"];
  return <div className="admin-editor-wrap"><button className="admin-close" type="button" onClick={onClose}><X /></button><form className="admin-editor" onSubmit={submit}><p className="eyebrow">Controlled global settings</p><h2>Contact, navigation, footer and SEO defaults</h2><p>Draft values do not overwrite the live public setting. Navigation and social links use JSON; all other settings use plain text.</p><label className="admin-field"><span>Setting</span><select name="settingKey" defaultValue={text(row ?? {}, "settingKey") || "contact_email"}>{keys.map((key) => <option key={key}>{key}</option>)}</select></label><AdminField label="Draft value" name="value" defaultValue={text(row ?? {}, "draftValueText") || text(row ?? {}, "valueText")} required textarea />{message && <Notice error={!message.startsWith("Draft setting")}>{message}</Notice>}<button className="admin-primary"><Save size={16} />Save setting draft</button></form>{row && <WorkflowButtons entity="settings" row={row} onDone={() => void utils.admin.list.invalidate({ entity: "settings" })} />}</div>;
}

function ContentManager() {
  const [entity, setEntity] = useState<Entity>("pages");
  const [selected, setSelected] = useState<AdminRow | null | undefined>(undefined);
  const query = trpc.admin.list.useQuery({ entity }, { retry: false });
  const rows = (query.data ?? []) as unknown as AdminRow[];
  return <><div className="admin-title"><p className="eyebrow">Bilingual CMS</p><h1>Editorial content and publication.</h1><p>Draft → internal review → independent approval → publication. Authors cannot approve their own new content.</p></div><div className="admin-tabs-small">{(["pages", "news", "programmes", "resources", "datasets", "events", "research", "team", "policies", "collaborations", "settings"] as Entity[]).map((item) => <button type="button" key={item} className={entity === item ? "active" : ""} onClick={() => { setEntity(item); setSelected(undefined); }}>{item}</button>)}</div><div className="admin-toolbar"><span>{rows.length} records</span><button type="button" onClick={() => setSelected(null)}><Plus size={17} />New draft</button></div>{query.isError && <Notice error>{query.error.message}</Notice>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Workflow</th><th>Languages</th><th>Owner</th><th>Updated</th><th><span className="sr-only">Edit</span></th></tr></thead><tbody>{rows.map((row) => <tr key={number(row, "id")}><td><strong>{text(row, "titleEn") || text(row, "fullName") || text(row, "organisationName") || text(row, "settingKey")}</strong><span>{text(row, "titleFr") || text(row, "draftValueText") || text(row, "valueText")}</span></td><td><span className={`admin-status admin-status-${text(row, "status")}`}>{text(row, "status").replace("_", " ")}</span></td><td>{text(row, "titleEn") || text(row, "fullName") || text(row, "organisationName") ? (text(row, "titleEn") && text(row, "titleFr") || text(row, "fullName") || text(row, "organisationName") ? "EN + FR linked" : "Incomplete") : "—"}</td><td>{number(row, "ownerId") || "—"}</td><td>{text(row, "updatedAt") ? formatDate(text(row, "updatedAt"), "en") : "—"}</td><td><button type="button" onClick={() => setSelected(row)}>Edit<ChevronRight size={15} /></button></td></tr>)}</tbody></table></div>{selected !== undefined && <div className="admin-modal" role="dialog" aria-modal="true" aria-label="Content editor">{entity === "settings" ? <SettingEditor row={selected} onClose={() => setSelected(undefined)} /> : ["events", "research", "team", "policies", "collaborations"].includes(entity) ? <InstitutionalEditor entity={entity as InstitutionalEntity} row={selected} onClose={() => setSelected(undefined)} /> : <ContentEditor entity={entity} row={selected} onClose={() => setSelected(undefined)} />}</div>}</>;
}

function PledgeReview({ row }: { row: AdminRow }) {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const mutation = trpc.admin.reconcilePledge.useMutation({ onSuccess: () => { setMessage("Reconciliation recorded and audited."); void utils.admin.submissions.invalidate({ kind: "pledges" }); void utils.public.supportTotals.invalidate(); }, onError: (error) => setMessage(error.message) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    mutation.mutate({ id: number(row, "id"), status: String(data.get("status")) as "confirmed" | "cancelled" | "rejected", confirmedAmountFcfa: Number(data.get("amount")) || undefined, reconciliationNote: String(data.get("note") ?? "") });
  };
  return <form className="pledge-review" onSubmit={submit}><div className="admin-form-grid"><label className="admin-field"><span>Decision</span><select name="status" defaultValue="confirmed"><option value="confirmed">Confirm after reconciliation</option><option value="cancelled">Cancelled</option><option value="rejected">Rejected</option></select></label><AdminField label="Confirmed amount FCFA" name="amount" type="number" defaultValue={number(row, "amountFcfa")} /></div><AdminField label="Reconciliation evidence note" name="note" defaultValue={text(row, "reconciliationNote")} required textarea /><button className="admin-primary" type="submit" disabled={mutation.isPending}><Check size={16} />Record finance decision</button>{message && <Notice error={!message.startsWith("Reconciliation")}>{message}</Notice>}</form>;
}

function Submissions() {
  const [kind, setKind] = useState<SubmissionKind>("contacts");
  const [expanded, setExpanded] = useState<number | null>(null);
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const query = trpc.admin.submissions.useQuery({ kind }, { retry: false });
  const review = trpc.admin.reviewSubmission.useMutation({ onSuccess: () => { setMessage("Review status updated and audited."); void utils.admin.submissions.invalidate(); void utils.admin.overview.invalidate(); }, onError: (error) => setMessage(error.message) });
  const rows = (query.data ?? []) as unknown as AdminRow[];
  const hidden = new Set(["unsubscribeTokenHash"]);
  return <><div className="admin-title"><p className="eyebrow">Restricted review queues</p><h1>Requests, subscriptions and pledges.</h1><p>Access is limited by role. These records are not public content and must not be copied into public survivor or donor stories.</p></div><div className="admin-tabs-small">{(["contacts", "volunteers", "partnerships", "pledges", "subscribers"] as SubmissionKind[]).map((item) => <button type="button" key={item} className={kind === item ? "active" : ""} onClick={() => { setKind(item); setExpanded(null); }}>{item}</button>)}</div>{message && <Notice error={!message.startsWith("Review")}>{message}</Notice>}{query.isError && <Notice error>{query.error.message}</Notice>}<div className="submission-list">{rows.map((row) => { const id = number(row, "id"); return <article key={id}><button className="submission-summary" type="button" onClick={() => setExpanded(expanded === id ? null : id)}><span>#{id}</span><strong>{text(row, "name") || text(row, "displayName") || text(row, "organisationName") || text(row, "email")}</strong><span>{text(row, "reviewStatus") || text(row, "pledgeStatus") || text(row, "subscriptionStatus")}</span><span>{formatDate(text(row, "createdAt") || text(row, "consentAt"), "en")}</span><ChevronRight /></button>{expanded === id && <div className="submission-detail"><dl>{Object.entries(row).filter(([key, value]) => !hidden.has(key) && value != null && !(value instanceof Date) && typeof value !== "object").map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>{kind === "pledges" && <PledgeReview row={row} />}{["contacts", "volunteers", "partnerships"].includes(kind) && <div className="review-buttons">{(kind === "volunteers" ? ["in_review", "accepted", "declined", "archived"] : ["in_review", "responded", "archived"]).map((status) => <button key={status} type="button" disabled={review.isPending} onClick={() => review.mutate({ kind: kind as "contacts" | "volunteers" | "partnerships", id, status: status as "in_review" | "responded" | "accepted" | "declined" | "archived" })}>{status.replace("_", " ")}</button>)}</div>}</div>}</article>; })}{!query.isLoading && rows.length === 0 && <div className="admin-empty">No records in this queue.</div>}</div></>;
}

function MediaManager() {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<{ key: string; url: string; contentType: string; fileName: string } | null>(null);
  const query = trpc.storage.list.useQuery(undefined, { retry: false });
  const capabilities = trpc.storage.capabilities.useQuery(undefined, { retry: false });
  const [directBusy, setDirectBusy] = useState(false);
  const prepare = trpc.storage.createUpload.useMutation();
  const complete = trpc.storage.completeUpload.useMutation();
  const upload = trpc.storage.upload.useMutation({ onSuccess: () => { setMessage("File uploaded to protected storage and saved as draft."); void utils.storage.list.invalidate(); }, onError: (error) => setMessage(error.message) });
  const approve = trpc.storage.approve.useMutation({ onSuccess: () => { setMessage("Media publication state updated."); void utils.storage.list.invalidate(); }, onError: (error) => setMessage(error.message) });
  const remove = trpc.storage.remove.useMutation({ onSuccess: () => { setMessage("Media record and stored object deleted."); setPreview(null); void utils.storage.list.invalidate(); }, onError: (error) => setMessage(error.message) });
  const previewFile = async (key: string, contentType: string, fileName: string) => {
    try { const data = await utils.storage.url.fetch({ key }); setPreview({ key, url: data.url, contentType, fileName }); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Preview could not be created."); }
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); const file = data.get("file");
    if (!(file instanceof File) || !file.size) { setMessage("Choose a permitted file first."); return; }
    if (file.size > 8 * 1024 * 1024) { setMessage("Maximum application file size is 8 MB."); return; }
    const metadata = {
      name: file.name, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "application/pdf",
      sourceLabel: String(data.get("sourceLabel") ?? ""), usagePermission: String(data.get("usagePermission") ?? ""),
      consentStatus: String(data.get("consentStatus") ?? ""), altEn: String(data.get("altEn") ?? ""),
      altFr: String(data.get("altFr") ?? ""), restrictions: String(data.get("restrictions") ?? ""),
    };
    if (capabilities.data?.mode === "direct") {
      setDirectBusy(true); setMessage("");
      try {
        const prepared = await prepare.mutateAsync({ ...metadata, sizeBytes: file.size });
        const response = await fetch(prepared.uploadUrl, { method: "PUT", headers: prepared.headers, body: file });
        if (!response.ok) throw new Error("The object store rejected the direct upload. No public media record was created.");
        await complete.mutateAsync({ id: prepared.id });
        setMessage("File uploaded to protected storage and saved as draft.");
        await utils.storage.list.invalidate();
        form.reset();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Direct upload failed.");
      } finally { setDirectBusy(false); }
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ""; for (let index = 0; index < bytes.length; index += 32768) binary += String.fromCharCode(...bytes.subarray(index, index + 32768));
    upload.mutate({ ...metadata, contentBase64: btoa(binary) });
  };
  const rows = (query.data ?? []) as unknown as AdminRow[];
  return <><div className="admin-title"><p className="eyebrow">Protected object storage</p><h1>Media, permission and public release.</h1><p>Uploads remain drafts. Public URLs are issued only after approval and publication; expiring URLs are never stored as asset keys.</p></div><form className="media-upload" onSubmit={submit}><label className="file-input"><Upload /><span>JPEG, PNG, WebP or PDF · maximum 8 MB</span><input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required /></label><div className="admin-form-grid"><AdminField label="Source / authorship" name="sourceLabel" required /><AdminField label="Usage permission" name="usagePermission" required /><AdminField label="Consent status" name="consentStatus" required /><AdminField label="English alt text" name="altEn" required /><AdminField label="Texte alternatif français" name="altFr" required /></div><AdminField label="Restrictions" name="restrictions" textarea /><button className="admin-primary" disabled={upload.isPending || directBusy}><Upload size={16} />{upload.isPending || directBusy ? "Uploading…" : "Upload as restricted draft"}</button></form>{message && <Notice error={message.includes("required") || message.includes("permission") || message.includes("invalid") || message.includes("Maximum") || message.includes("Choose")}>{message}</Notice>}{query.isError && <Notice error>{query.error.message}</Notice>}<div className="media-list">{rows.map((row) => <article key={number(row, "id")}><Image /><div><strong>{text(row, "fileName")}</strong><span>{text(row, "contentType")} · {(number(row, "sizeBytes") / 1024).toFixed(0)} KB · {text(row, "status")}</span><small>{text(row, "sourceLabel")} · {text(row, "consentStatus")}</small>{bool(row, "publicationApproved") && text(row, "status") === "published" && <code>Public path: /api/media/{number(row, "id")}</code>}</div><div><button type="button" onClick={() => void previewFile(text(row, "storageKey"), text(row, "contentType"), text(row, "fileName"))}>Preview</button><button type="button" onClick={() => approve.mutate({ id: number(row, "id"), approved: !bool(row, "publicationApproved") })}>{bool(row, "publicationApproved") ? "Unpublish" : "Approve & publish"}</button><button type="button" aria-label="Delete media" onClick={() => remove.mutate({ key: text(row, "storageKey") })}><Trash2 size={16} /></button></div></article>)}</div>{preview && <div className="media-preview"><button type="button" onClick={() => setPreview(null)}><X /></button>{preview.contentType.startsWith("image/") ? <img className="media-preview-image" src={preview.url} alt={preview.fileName} /> : <a className="admin-primary" href={preview.url} target="_blank" rel="noreferrer">Open protected PDF in a new tab</a>}<code>{preview.key}</code></div>}</>;
}

function Notifications() {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const query = trpc.admin.notifications.useQuery(undefined, { retry: false });
  const retry = trpc.admin.retryNotification.useMutation({ onSuccess: (result) => { setMessage(result.accepted ? `Transport accepted this message (${result.transport}). Inbox delivery is not claimed.` : "The message remains queued or failed; review the recorded error."); void utils.admin.notifications.invalidate(); }, onError: (error) => setMessage(error.message) });
  const process = trpc.admin.processNotifications.useMutation({ onSuccess: (result) => { setMessage(`${result.processed} due notification(s) processed.`); void utils.admin.notifications.invalidate(); }, onError: (error) => setMessage(error.message) });
  return <><div className="admin-title"><p className="eyebrow">Durable notification queue</p><h1>Reviewable delivery states, not delivery guesses.</h1><p>“Sent” means the configured transport accepted the message. It does not prove inbox delivery. Mock transport is for local verification only.</p></div><div className="admin-toolbar"><span>{query.data?.length ?? 0} notification records</span><button type="button" disabled={process.isPending} onClick={() => process.mutate()}>Process due retries</button></div>{message && <Notice>{message}</Notice>}{query.isError && <Notice error>{query.error.message}</Notice>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference</th><th>Recipient</th><th>Status</th><th>Transport / attempts</th><th>Last error</th><th>Action</th></tr></thead><tbody>{query.data?.map((row) => <tr key={row.id}><td>{row.kind} #{row.submissionId}<span>{row.subject}</span></td><td>{row.recipient}</td><td><span className={`admin-status admin-status-${row.status}`}>{row.status}</span></td><td>{row.transport} · {row.attempts}</td><td>{row.lastError ?? "—"}</td><td><button type="button" disabled={retry.isPending || row.status === "sent"} onClick={() => retry.mutate({ id: row.id })}>Retry</button></td></tr>)}</tbody></table></div></>;
}

function People() {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState("");
  const query = trpc.admin.users.useQuery(undefined, { retry: false });
  const mutation = trpc.admin.setStaffRole.useMutation({ onSuccess: () => { setMessage("Staff role updated, audited and prior sessions revoked."); void utils.admin.users.invalidate(); }, onError: (error) => setMessage(error.message) });
  const access = trpc.admin.setStaffAccess.useMutation({ onSuccess: () => { setMessage("Account access updated and all prior sessions revoked."); void utils.admin.users.invalidate(); }, onError: (error) => setMessage(error.message) });
  return <><div className="admin-title"><p className="eyebrow">Role-based access</p><h1>People and least privilege.</h1><p>Only authorised administrators can change roles. Staff identities originate from the configured OAuth provider; no public default password exists.</p></div>{message && <Notice>{message}</Notice>}{query.isError && <Notice error>{query.error.message}</Notice>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Built-in role</th><th>Staff permission</th><th>Last sign in</th><th>Access</th><th>Action</th></tr></thead><tbody>{query.data?.map((user) => <tr key={user.id}><td>{user.name ?? "—"}</td><td>{user.email ?? "—"}</td><td>{user.role}</td><td><select aria-label={`Role for ${user.name ?? user.id}`} value={user.staffRole} disabled={mutation.isPending} onChange={(event) => mutation.mutate({ id: user.id, staffRole: event.target.value as typeof user.staffRole })}>{["staff", "super_admin", "communications_editor", "programme_editor", "data_reviewer", "finance_reviewer", "auditor"].map((role) => <option key={role}>{role}</option>)}</select></td><td>{formatDate(user.lastSignInAt, "en")}</td><td>{user.disabledAt ? "Deactivated" : "Active"}</td><td><button type="button" disabled={access.isPending} onClick={() => access.mutate({ id: user.id, active: Boolean(user.disabledAt) })}>{user.disabledAt ? "Reactivate" : "Deactivate & revoke"}</button></td></tr>)}</tbody></table></div></>;
}

function AuditLog() {
  const query = trpc.admin.audit.useQuery(undefined, { retry: false });
  return <><div className="admin-title"><p className="eyebrow">Traceability</p><h1>Administrative audit record.</h1><p>Content, roles, submissions and finance decisions are recorded with actor, entity and time. Audit access is read-only.</p></div>{query.isError && <Notice error>{query.error.message}</Notice>}<div className="audit-list">{query.data?.map((entry) => <article key={entry.id}><Activity /><div><strong>{entry.action}</strong><span>{entry.entityType} · {entry.entityId ?? "system"}</span>{entry.detailsJson && <code>{entry.detailsJson}</code>}</div><div><span>Actor #{entry.actorId ?? "—"}</span><time>{formatDate(entry.createdAt, "en")}</time></div></article>)}</div></>;
}

export default function Admin() {
  const { user, isLoading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [tab, setTab] = useState<Tab>("overview");
  const [menu, setMenu] = useState(false);
  const navigation = useMemo(() => [
    ["overview", "Overview", LayoutDashboard], ["content", "Content & review", FileText], ["submissions", "Review queues", Database],
    ["media", "Media library", Image], ["notifications", "Notifications", Mail], ["people", "People & roles", Users], ["audit", "Audit log", Activity],
  ] as const, []);
  if (isLoading) return <div className="admin-auth-loading"><LockKeyhole /><p>Verifying staff session…</p></div>;
  if (!user) return null;
  if (user.role !== "admin" && user.staffRole === "staff") return <div className="admin-auth-loading"><LockKeyhole /><h1>Staff permission required</h1><p>Your identity is authenticated, but no administrative role has been assigned. Contact a super-admin.</p><Link to="/en">Return to public website</Link></div>;
  const navigate = (next: Tab) => { setTab(next); setMenu(false); };
  return <div className="admin-shell"><aside className={`admin-sidebar ${menu ? "admin-sidebar-open" : ""}`}><Link to="/en" className="admin-brand"><OfficialLogo alt="" /><span><strong>ASMI</strong><small>Institutional workspace</small></span></Link><nav>{navigation.map(([id, label, Icon]) => <button type="button" key={id} className={tab === id ? "active" : ""} onClick={() => navigate(id)}><Icon size={18} />{label}</button>)}</nav><div className="admin-user"><span>{user.name ?? user.email}</span><small>{user.staffRole}</small><button type="button" onClick={logout}><LogOut size={16} />Sign out</button></div></aside><main className="admin-main"><div className="admin-mobile-top"><button type="button" onClick={() => setMenu(!menu)} aria-label="Toggle admin menu">{menu ? <X /> : <Menu />}</button><strong>ASMI Workspace</strong><Link to="/en"><ArrowLeft /></Link></div>{tab === "overview" && <Overview onNavigate={navigate} />}{tab === "content" && <ContentManager />}{tab === "submissions" && <Submissions />}{tab === "media" && <MediaManager />}{tab === "notifications" && <Notifications />}{tab === "people" && <People />}{tab === "audit" && <AuditLog />}</main></div>;
}
