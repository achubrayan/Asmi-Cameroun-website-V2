import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createLoginHandler, createOAuthCallbackHandler } from "./auth";
import { Paths } from "@contracts/constants";
import { log } from "./lib/logger";
import { handleClientLog } from "./lib/clientlog";
import { REQUEST_ID_HEADER, runWithRequestId } from "./lib/requestcontext";
import { findLegacyRedirect, publicRoutes } from "./routes/public";
import { allowStructuredData, renderPublicHtml } from "./lib/render-public";

export type AppOptions = {
  /** Build-time embedded browser shell for serverless rendering. */
  htmlTemplate?: string;
};

export function createApp(options: AppOptions = {}) {
  const app = new Hono<{ Bindings: HttpBindings }>();

  app.use("*", async (c, next) => {
    const requestId = crypto.randomUUID();
    if (c.req.path === "/api/log") {
      await next();
      return;
    }
    const start = Date.now();
    await runWithRequestId(requestId, async () => {
      await next();
      c.res.headers.set(REQUEST_ID_HEADER, requestId);
      if (!c.req.path.startsWith("/api/")) return;
      log.info("request", {
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        durationMs: Date.now() - start,
      });
    });
  });

  app.use("*", async (c, next) => {
    c.header("X-Content-Type-Options", "nosniff");
    c.header("X-Frame-Options", "DENY");
    c.header("Referrer-Policy", "strict-origin-when-cross-origin");
    c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (env.isProduction) {
      c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      c.header("Content-Security-Policy", "default-src 'self'; img-src 'self' data: https:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'sha256-tf/x7MokX7/+RXrpvnA+JqASWmI7GAsyvbDykAHhIyM='; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
    }
    await next();
  });

  app.use("*", async (c, next) => {
    if (!c.req.path.startsWith("/api/")) {
      const destination = await findLegacyRedirect(c.req.path);
      if (destination) return c.redirect(destination, 301);
    }
    await next();
  });

  app.route("/", publicRoutes);
  app.use("/api/trpc/*", bodyLimit({ maxSize: 14 * 1024 * 1024 }));
  app.get("/api/auth/login", createLoginHandler());
  app.get(Paths.oauthCallback, createOAuthCallbackHandler());
  app.use("/api/trpc/*", async (c) => fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  }));
  app.post("/api/log", bodyLimit({ maxSize: 64 * 1024, onError: (c) => c.body(null, 413) }), handleClientLog);
  app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

  app.onError((err, c) => {
    log.error("unhandled request error", {
      method: c.req.method,
      path: c.req.path,
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    });
    return c.json({ error: "Internal Server Error" }, 500);
  });

  if (options.htmlTemplate) {
    const template = options.htmlTemplate;
    app.notFound(async (c) => {
      const htmlCandidate = !/\.[a-z0-9]{1,10}$/i.test(c.req.path) || /\.html?$/i.test(c.req.path);
      const pageRequest = ["GET", "HEAD"].includes(c.req.method) && htmlCandidate;
      if (!pageRequest) return c.json({ error: "Not Found" }, 404);
      const rendered = await renderPublicHtml(template, c.req.path);
      if (rendered.structuredData) c.header("Content-Security-Policy", allowStructuredData(rendered.structuredData));
      return c.html(rendered.html, rendered.status);
    });
  }

  return app;
}

const app = createApp();
export default app;
