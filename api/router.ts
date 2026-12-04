import { adminRouter } from "./admin-router";
import { authRouter } from "./auth-router";
import { formRouter } from "./form-router";
import { createRouter, publicQuery } from "./middleware";
import { publicRouter } from "./public-router";
import { storageRouter } from "./storage-router";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  public: publicRouter,
  forms: formRouter,
  admin: adminRouter,
  storage: storageRouter,
});

export type AppRouter = typeof appRouter;
