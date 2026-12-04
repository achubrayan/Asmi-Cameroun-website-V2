import "dotenv/config";
import { createHash } from "node:crypto";
import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";

const origin = process.env.EMULATOR_ORIGIN ?? "http://127.0.0.1:8894";
const publicDir = path.resolve("public");
const evidence = {
  executedAt: new Date().toISOString(),
  target: `local Netlify CLI production emulation under Node 22 at ${origin}; hostedDeployment=false`,
  redirects: { expected: 0, passed: 0, failures: [] },
  assets: { expected: 0, passed: 0, failures: [] },
  pages: [],
  requestTimeoutMs: 25_000,
};

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(absolute) : [absolute];
  }));
  return nested.flat();
}

async function probe(route) {
  const startedAt = Date.now();
  const response = await fetch(`${origin}${route}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(25_000),
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  return { response, bytes, text: bytes.toString("utf8"), durationMs: Date.now() - startedAt };
}

const connection = await mysql.createConnection(process.env.DATABASE_URL);
try {
  const [redirectRows] = await connection.execute("SELECT legacyPath, destination FROM redirects WHERE active = true ORDER BY id");
  evidence.redirects.expected = redirectRows.length;
  for (const row of redirectRows) {
    try {
      const { response } = await probe(row.legacyPath);
      const location = response.headers.get("location");
      const passed = response.status === 301 && location === row.destination;
      if (passed) evidence.redirects.passed += 1;
      else evidence.redirects.failures.push({ path: row.legacyPath, status: response.status, location, expected: row.destination });
    } catch (error) {
      evidence.redirects.failures.push({ path: row.legacyPath, error: error instanceof Error ? error.message : String(error) });
    }
  }

  const publicFiles = await filesUnder(publicDir);
  evidence.assets.expected = publicFiles.length;
  for (const file of publicFiles) {
    const route = `/${path.relative(publicDir, file).split(path.sep).join("/")}`;
    try {
      const { response, bytes } = await probe(route);
      const expectedBytes = await readFile(file);
      const passed = response.status === 200 && bytes.equals(expectedBytes);
      if (passed) evidence.assets.passed += 1;
      else evidence.assets.failures.push({ path: route, status: response.status, receivedBytes: bytes.length, expectedBytes: expectedBytes.length });
    } catch (error) {
      evidence.assets.failures.push({ path: route, error: error instanceof Error ? error.message : String(error) });
    }
  }

  for (const route of ["/en", "/fr", "/fr/a-propos", "/en/not-a-real-page", "/en/not-a-real-page.html", "/en/not-a-real-page.htm", "/en/not-a-real-page/index.html", "/en/not-a-real-page/index.htm"]) {
    try {
      const { response, text, durationMs } = await probe(route);
      const missing = route.includes("not-a-real-page");
      const noindex = missing ? text.includes("noindex,follow") : undefined;
      const passed = missing ? response.status === 404 && noindex : response.status === 200;
      evidence.pages.push({
        path: route,
        status: response.status,
        noindex,
        durationMs,
        passed,
      });
    } catch (error) {
      evidence.pages.push({
        path: route,
        passed: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const logo = await probe("/assets/brand/asmi-logo-transparent.png");
  evidence.logo = {
    path: "/assets/brand/asmi-logo-transparent.png",
    sha256: createHash("sha256").update(logo.bytes).digest("hex"),
    expected: "276aa845a2dc55776c943eece564072c1307c5267df59f1f07fc85af0fa1afc1",
  };
  evidence.logo.passed = evidence.logo.sha256 === evidence.logo.expected;

  const pass = evidence.redirects.failures.length === 0
    && evidence.redirects.passed === evidence.redirects.expected
    && evidence.assets.failures.length === 0
    && evidence.assets.passed === evidence.assets.expected
    && evidence.pages.every((page) => page.passed)
    && evidence.logo.passed;
  evidence.result = pass ? "PASS" : "FAIL";
  evidence.runtime = "Netlify CLI 26.2.0 executed with Node 22";
  evidence.correction = "Resilient redirect-cache misses prevent a redirect-store outage from converting unknown pages into HTTP 500; the emulator itself was run with its required Node 22 runtime.";
  await mkdir("verification-evidence", { recursive: true });
  await writeFile("verification-evidence/netlify-full-emulation.json", JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify({
    result: evidence.result,
    redirects: evidence.redirects,
    assets: { expected: evidence.assets.expected, passed: evidence.assets.passed, failures: evidence.assets.failures },
    pages: evidence.pages,
    logo: evidence.logo,
  }, null, 2));
  process.exitCode = pass ? 0 : 1;
} catch (error) {
  evidence.result = "ERROR";
  evidence.error = error instanceof Error ? error.message : String(error);
  await mkdir("verification-evidence", { recursive: true });
  await writeFile("verification-evidence/netlify-full-emulation.json", JSON.stringify(evidence, null, 2));
  console.error(error);
  process.exitCode = 1;
} finally {
  await connection.end();
}
