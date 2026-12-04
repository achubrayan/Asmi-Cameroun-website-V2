import type { Hono } from "hono";
import type { HttpBindings } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import fs from "fs";
import path from "path";

type App = Hono<{ Bindings: HttpBindings }>;

export function serveStaticFiles(app: App) {
  const distPath = path.resolve(import.meta.dirname, "../dist/public");

  app.use("*", serveStatic({ root: "./dist/public" }));

  app.notFound(async (c) => {
    const isPageRequest = ["GET", "HEAD"].includes(c.req.method) && !path.extname(c.req.path);
    if (!isPageRequest) return c.json({ error: "Not Found" }, 404);
    const indexPath = path.resolve(distPath, "index.html");
    const content = fs.readFileSync(indexPath, "utf-8");
    const { renderPublicHtml, allowStructuredData } = await import("./render-public");
    const rendered = await renderPublicHtml(content, c.req.path);
    if (rendered.structuredData) c.header("Content-Security-Policy", allowStructuredData(rendered.structuredData));
    return c.html(rendered.html, rendered.status);
  });
}
