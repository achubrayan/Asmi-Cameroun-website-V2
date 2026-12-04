import * as cookie from "cookie";
import { eq } from "drizzle-orm";
import { users } from "@db/schema";
import { Session } from "@contracts/constants";
import { getDb } from "./queries/connection";
import { getSessionCookieOptions } from "./lib/cookies";
import { createRouter, authedQuery, publicQuery } from "./middleware";

export const authRouter = createRouter({
  me: publicQuery.query((opts) => opts.ctx.user ?? null),
  logout: authedQuery.mutation(async ({ ctx }) => {
    await getDb().update(users).set({ sessionRevokedAt: new Date() }).where(eq(users.id, ctx.user.id));
    const opts = getSessionCookieOptions(ctx.req.headers);
    ctx.resHeaders.append(
      "set-cookie",
      cookie.serialize(Session.cookieName, "", {
        httpOnly: opts.httpOnly,
        path: opts.path,
        sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
        secure: opts.secure,
        maxAge: 0,
      }),
    );
    return { success: true };
  }),
});
