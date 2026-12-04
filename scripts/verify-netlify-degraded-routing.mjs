import { mkdir, writeFile } from "node:fs/promises";

process.env.NODE_ENV = "production";
process.env.AUTH_PROVIDER = "oidc";
process.env.AUTH_SECRET = "test-only-degraded-routing-secret";
process.env.DATABASE_URL = "mysql://test-only:invalid@127.0.0.1:1/asmi_unavailable";
process.env.PUBLIC_ORIGIN = "https://staging.example";
process.env.EMAIL_TRANSPORT = "disabled";
process.env.NOTIFICATION_WORKER = "disabled";

const { default: handler } = await import("../netlify/functions-dist/site.js");
const origin = "https://staging.example";
const evidence = {
  executedAt: new Date().toISOString(),
  target: "built Netlify site function with an intentionally unavailable non-production database endpoint",
  checks: [],
};

async function probe(path) {
  const response = await handler(new Request(`${origin}${path}`));
  const text = await response.text();
  return { response, text };
}

try {
  const missing = await probe("/en/not-a-real-page");
  evidence.checks.push({
    path: "/en/not-a-real-page",
    status: missing.response.status,
    noindex: missing.text.includes("noindex,follow"),
    stagingCanonical: missing.text.includes('<link rel="canonical" href="https://staging.example/en/not-a-real-page">'),
  });

  const prettyFile = await probe("/en/not-a-real-page/index.html");
  evidence.checks.push({
    path: "/en/not-a-real-page/index.html",
    status: prettyFile.response.status,
    noindex: prettyFile.text.includes("noindex,follow"),
  });

  const legacy = await probe("/about");
  evidence.checks.push({ path: "/about with redirect store unavailable", status: legacy.response.status });

  const robots = await probe("/robots.txt");
  evidence.checks.push({
    path: "/robots.txt",
    status: robots.response.status,
    stagingSitemap: robots.text.includes("Sitemap: https://staging.example/sitemap.xml"),
  });

  const pass = evidence.checks.every((check) => {
    if (check.path === "/en/not-a-real-page") return check.status === 404 && check.noindex && check.stagingCanonical;
    if (check.path === "/en/not-a-real-page/index.html") return check.status === 404 && check.noindex;
    if (check.path === "/about with redirect store unavailable") return check.status === 404;
    if (check.path === "/robots.txt") return check.status === 200 && check.stagingSitemap;
    return false;
  });
  evidence.result = pass ? "PASS" : "FAIL";
  evidence.interpretation = "A redirect-store outage no longer converts unknown pages into HTTP 500. Dynamic content that genuinely requires the database is not claimed available during an outage.";
  await mkdir("verification-evidence", { recursive: true });
  await writeFile("verification-evidence/netlify-degraded-routing.json", JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
  process.exit(pass ? 0 : 1);
} catch (error) {
  evidence.result = "ERROR";
  evidence.error = error instanceof Error ? error.message : String(error);
  await mkdir("verification-evidence", { recursive: true });
  await writeFile("verification-evidence/netlify-degraded-routing.json", JSON.stringify(evidence, null, 2));
  console.error(error);
  process.exit(1);
}
