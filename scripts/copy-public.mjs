import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const sourceRoot = path.resolve("public");
const outputRoot = path.resolve("dist/public");
const files = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const source = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(source);
    else files.push(source);
  }
}
walk(sourceRoot);

for (const source of files) {
  const relative = path.relative(sourceRoot, source);
  const destination = path.join(outputRoot, relative);
  mkdirSync(path.dirname(destination), { recursive: true });
  let copied = false;
  let lastError = "unknown copy failure";
  for (let attempt = 1; attempt <= 5 && !copied; attempt += 1) {
    try {
      mkdirSync(path.dirname(destination), { recursive: true });
      copyFileSync(source, destination);
      copied = existsSync(destination) && statSync(destination).size === statSync(source).size;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
  if (!copied) throw new Error(`Unable to preserve public asset after five attempts: ${relative}: ${lastError}`);
}

const findMissing = () => files.filter((source) => {
  const destination = path.join(outputRoot, path.relative(sourceRoot, source));
  return !existsSync(destination) || statSync(destination).size !== statSync(source).size;
});
let missing = findMissing();
for (let pass = 1; pass <= 5 && missing.length; pass += 1) {
  for (const source of missing) {
    const destination = path.join(outputRoot, path.relative(sourceRoot, source));
    try {
      mkdirSync(path.dirname(destination), { recursive: true });
      copyFileSync(source, destination);
    } catch { /* the final inventory below remains authoritative */ }
  }
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
  missing = findMissing();
}
if (missing.length) throw new Error(`Final public asset inventory failed: ${missing.map((file) => path.relative(sourceRoot, file)).join(", ")}`);
console.log(`Verified ${files.length} preserved public files in dist/public.`);
