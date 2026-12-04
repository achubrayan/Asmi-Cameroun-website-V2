import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const root = process.cwd();
const template = await readFile(path.join(root, "dist/public/index.html"), "utf8");
if (!template.includes('<div id="root"></div>') || !template.includes("<title>")) {
  throw new Error("The browser shell is incomplete; refusing to build serverless rendering.");
}
const outdir = path.join(root, "netlify/functions-dist");
await mkdir(outdir, { recursive: true });
const result = await build({
  entryPoints: [
    path.join(root, "netlify/functions-src/site.ts"),
    path.join(root, "netlify/functions-src/notifications.ts"),
  ],
  outdir,
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node22",
  sourcemap: false,
  metafile: true,
  define: { __ASMI_HTML_TEMPLATE__: JSON.stringify(template) },
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
  logLevel: "info",
});
await writeFile(path.join(root, "dist/netlify-function-inventory.json"), JSON.stringify({
  generatedAt: new Date().toISOString(),
  templateBytes: Buffer.byteLength(template),
  outputs: Object.keys(result.metafile.outputs).sort(),
}, null, 2));
