import "dotenv/config";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const sourceName = `asmi_netlify_source_${runId}`;
const restoredName = `asmi_netlify_restore_${runId}`;
const original = new URL(process.env.DATABASE_URL ?? "");
if (!original.protocol.startsWith("mysql")) throw new Error("A MySQL-compatible DATABASE_URL is required.");

function databaseUrl(name) {
  const url = new URL(original.href);
  url.pathname = `/${name}`;
  return url.href;
}

function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: process.cwd(), env, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; });
    child.stderr.on("data", (chunk) => { output += chunk; });
    child.on("error", reject);
    child.on("exit", (code) => code === 0 ? resolve(output) : reject(new Error(`${command} ${args.join(" ")} failed (${code}).`)));
  });
}

async function coldFunctionProbe(url, marker, submit) {
  const code = `
    const { default: handler } = await import('./netlify/functions-dist/site.js');
    const page = await handler(new Request('https://restore.example/en'));
    const html = await page.text();
    let reference = null;
    if (${submit ? "true" : "false"}) {
      const response = await handler(new Request('https://restore.example/api/trpc/forms.contact', { method: 'POST', headers: { host: 'restore.example', origin: 'https://restore.example', 'content-type': 'application/json' }, body: JSON.stringify({ json: { name: ${JSON.stringify(marker)}, email: 'restore-verification@example.invalid', category: 'general', message: 'Non-sensitive isolated backup and restoration verification.', language: 'en', consent: true, website: '' } }) }));
      const body = await response.text();
      reference = JSON.parse(body)?.result?.data?.json?.reference ?? null;
      if (response.status !== 200 || !reference) { console.error(body); process.exit(1); }
    }
    console.log(JSON.stringify({ status: page.status, rendered: html.includes('Who we are') || html.includes('Safer decisions'), reference }));
    process.exit(page.status === 200 ? 0 : 1);
  `;
  const output = await run("node", ["--input-type=module", "-e", code], {
    ...process.env, DATABASE_URL: url, NODE_ENV: "production", EMAIL_TRANSPORT: "mock", NOTIFICATION_WORKER: "disabled",
  });
  return JSON.parse(output.trim().split("\n").at(-1));
}

const baseUrl = new URL(original.href);
baseUrl.pathname = "/";
const administrator = await mysql.createConnection({ uri: baseUrl.href, dateStrings: true });
const evidence = {
  executedAt: new Date().toISOString(),
  isolation: "two newly provisioned empty non-production databases; both removed after verification",
  migrationCommand: "npm run db:migrate",
  seedCommand: "npx tsx db/seed.ts",
  checks: [],
};

try {
  for (const name of [sourceName, restoredName]) {
    await administrator.query(`CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    const env = { ...process.env, DATABASE_URL: databaseUrl(name) };
    await run("npm", ["run", "db:migrate"], env);
    if (name === sourceName) await run("npx", ["tsx", "db/seed.ts"], env);
  }
  evidence.checks.push({ step: "fresh migration and seed", passed: true });

  const source = await mysql.createConnection({ uri: databaseUrl(sourceName), dateStrings: true });
  const restored = await mysql.createConnection({ uri: databaseUrl(restoredName), dateStrings: true });
  try {
    const [tableRows] = await source.query("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME", [sourceName]);
    const tables = tableRows.map((row) => row.TABLE_NAME).filter((name) => name !== "__drizzle_migrations");
    const backup = {};
    for (const table of tables) {
      const [rows] = await source.query(`SELECT * FROM \`${table}\``);
      backup[table] = rows;
    }
    await restored.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const [table, rows] of Object.entries(backup)) {
      for (const row of rows) {
        const columns = Object.keys(row);
        await restored.query(`INSERT INTO \`${table}\` (${columns.map((column) => `\`${column}\``).join(",")}) VALUES (${columns.map(() => "?").join(",")})`, Object.values(row));
      }
    }
    await restored.query("SET FOREIGN_KEY_CHECKS = 1");
    const counts = {};
    for (const table of tables) {
      const [[left]] = await source.query(`SELECT COUNT(*) AS count FROM \`${table}\``);
      const [[right]] = await restored.query(`SELECT COUNT(*) AS count FROM \`${table}\``);
      counts[table] = { source: Number(left.count), restored: Number(right.count) };
    }
    const mismatches = Object.entries(counts).filter(([, value]) => value.source !== value.restored);
    evidence.logicalBackup = { applicationTables: tables.length, rowCounts: counts, mismatches };
    evidence.checks.push({ step: "logical backup and clean-database restoration", passed: mismatches.length === 0 && tables.length === 23 });
    if (mismatches.length || tables.length !== 23) throw new Error("Restored table counts do not match the isolated source.");
  } finally {
    await source.end();
    await restored.end();
  }

  const marker = `ASMI restoration persistence ${runId}`;
  const before = await coldFunctionProbe(databaseUrl(restoredName), marker, true);
  evidence.checks.push({ step: "cold function write before local rebuild", passed: before.status === 200 && Boolean(before.reference), reference: before.reference });
  await run("npm", ["run", "build:netlify"]);
  const after = await coldFunctionProbe(databaseUrl(restoredName), marker, false);
  const verificationConnection = await mysql.createConnection(databaseUrl(restoredName));
  const [[persisted]] = await verificationConnection.execute("SELECT COUNT(*) AS count FROM contactEnquiries WHERE name = ?", [marker]);
  await verificationConnection.end();
  evidence.checks.push({ step: "new cold function process after local rebuild", passed: after.status === 200 && Number(persisted.count) === 1, persistedRows: Number(persisted.count) });
  evidence.hostedRedeploymentTested = false;
  evidence.result = evidence.checks.every((check) => check.passed) ? "PASS" : "FAIL";
} catch (error) {
  evidence.result = "ERROR";
  evidence.error = error instanceof Error ? error.message : String(error);
} finally {
  for (const name of [sourceName, restoredName]) {
    if (!name.startsWith("asmi_netlify_")) throw new Error("Unsafe verification database name.");
    await administrator.query(`DROP DATABASE IF EXISTS \`${name}\``);
  }
  await administrator.end();
  await mkdir("verification-evidence", { recursive: true });
  await writeFile("verification-evidence/netlify-backup-restoration.json", JSON.stringify(evidence, null, 2));
}

console.log(JSON.stringify(evidence, null, 2));
if (evidence.result !== "PASS") process.exit(1);
