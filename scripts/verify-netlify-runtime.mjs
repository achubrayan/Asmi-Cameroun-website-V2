import { mkdir, writeFile } from "node:fs/promises";

process.env.NODE_ENV = "production";
process.env.EMAIL_TRANSPORT = "mock";
process.env.NOTIFICATION_WORKER = "disabled";

const { default: handler } = await import("../netlify/functions-dist/site.js");
const { default: scheduled } = await import("../netlify/functions-dist/notifications.js");
const origin = "https://staging.example";
const evidence = { executedAt: new Date().toISOString(), target: "locally built Netlify Functions bundle with configured non-production database", checks: [] };

async function probe(path, options) {
  const response = await handler(new Request(`${origin}${path}`, options));
  const text = await response.text();
  return { response, text };
}

try {
  for (const [path, language] of [["/en", "en"], ["/fr", "fr"], ["/fr/a-propos", "fr"]]) {
    const { response, text } = await probe(path);
    evidence.checks.push({ path, status: response.status, serverRenderedRoot: text.includes('<div id="root">'), language: text.includes(`<html lang="${language}">`) });
  }
  const missing = await probe("/en/not-a-real-page");
  evidence.checks.push({ path: "/en/not-a-real-page", status: missing.response.status, noindex: missing.text.includes("noindex,follow") });
  const redirect = await probe("/about");
  evidence.checks.push({ path: "/about", status: redirect.response.status, location: redirect.response.headers.get("location") });

  const input = encodeURIComponent(JSON.stringify({ json: { slug: "about", language: "en" } }));
  const api = await probe(`/api/trpc/public.page?input=${input}`);
  evidence.checks.push({ path: "tRPC public.page", status: api.response.status, returnedPublishedAbout: api.text.includes("Who we are") && api.text.includes('"slugEn":"about"') });

  const unauthorised = await probe("/api/trpc/admin.overview");
  evidence.checks.push({ path: "anonymous admin.overview", status: unauthorised.response.status, rejected: unauthorised.response.status === 401 || unauthorised.response.status === 403 });

  const marker = `Netlify runtime verification ${Date.now()}`;
  const contact = await probe("/api/trpc/forms.contact", {
    method: "POST",
    headers: { "content-type": "application/json", origin, host: "staging.example" },
    body: JSON.stringify({ json: {
      name: marker, email: "netlify-verification@example.invalid", category: "general",
      message: "Non-sensitive automated verification of the built serverless form handler.", language: "en", consent: true, website: "",
    } }),
  });
  const contactBody = JSON.parse(contact.text);
  const reference = contactBody?.result?.data?.json?.reference;
  evidence.checks.push({ path: "forms.contact", status: contact.response.status, reference, accepted: contact.response.status === 200 && Boolean(reference) });

  const mysql = await import("mysql2/promise");
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const [rows] = await connection.execute("SELECT id, category, reviewStatus FROM contactEnquiries WHERE name = ? ORDER BY id DESC LIMIT 1", [marker]);
  const persisted = rows[0];
  evidence.checks.push({ path: "database persistence read-back", persisted: Boolean(persisted), category: persisted?.category, reviewStatus: persisted?.reviewStatus });
  if (persisted) {
    await connection.execute("DELETE FROM notificationDeliveries WHERE submissionKind = 'contact' AND submissionId = ?", [persisted.id]);
    await connection.execute("DELETE FROM contactEnquiries WHERE id = ?", [persisted.id]);
  }
  await connection.end();

  const scheduledResponse = await scheduled();
  evidence.checks.push({ path: "scheduled notifications", status: scheduledResponse.status, body: await scheduledResponse.text() });

  const pass = evidence.checks.every((check) => {
    if (["/en", "/fr", "/fr/a-propos"].includes(check.path)) return check.status === 200 && check.serverRenderedRoot && check.language;
    if (check.path === "/en/not-a-real-page") return check.status === 404 && check.noindex;
    if (check.path === "/about") return check.status === 301 && check.location === "/en/about";
    if (check.path === "tRPC public.page") return check.status === 200 && check.returnedPublishedAbout;
    if (check.path === "anonymous admin.overview") return check.rejected;
    if (check.path === "forms.contact") return check.accepted;
    if (check.path === "database persistence read-back") return check.persisted && check.category === "general";
    if (check.path === "scheduled notifications") return check.status === 200;
    return false;
  });
  evidence.result = pass ? "PASS" : "FAIL";
  await mkdir("verification-evidence", { recursive: true });
  await writeFile("verification-evidence/netlify-runtime.json", JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
  process.exit(pass ? 0 : 1);
} catch (error) {
  evidence.result = "ERROR";
  evidence.error = error instanceof Error ? error.message : String(error);
  await writeFile("verification-evidence/netlify-runtime.json", JSON.stringify(evidence, null, 2));
  console.error(error);
  process.exit(1);
}
