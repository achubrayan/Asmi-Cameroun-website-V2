import { serve } from "@hono/node-server";
import app from "./app";
import { env } from "./lib/env";
import { log } from "./lib/logger";
import { serveStaticFiles } from "./lib/vite";
import { processDueNotifications } from "./notifications";

export default app;

if (env.isProduction) {
  serveStaticFiles(app);
  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    log.info(`Server running on http://localhost:${port}/`);
  });

  // The continuous worker is only for the existing long-running preview. Netlify
  // uses its scheduled function instead, so no interval exists in that runtime.
  if (process.env.NOTIFICATION_WORKER !== "disabled") {
    const notificationWorker = setInterval(() => {
      void processDueNotifications().catch((error) => log.error("notification worker", {
        error: error instanceof Error ? error.message : String(error),
      }));
    }, 60_000);
    notificationWorker.unref();
  }
}
