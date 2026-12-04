import type { Context } from "hono";
import * as cookie from "cookie";
import { Session } from "@contracts/constants";
import { Errors } from "@contracts/errors";
import { env } from "./lib/env";
import { findUserByUnionId } from "./queries/users";

export async function authenticateRequest(headers: Headers) {
  const cookies = cookie.parse(headers.get("cookie") || "");
  const token = cookies[Session.cookieName];
  if (!token) throw Errors.forbidden("Invalid authentication token.");
  const { verifySessionToken } = await import("./kimi/session");
  const claim = await verifySessionToken(token);
  if (!claim) throw Errors.forbidden("Invalid authentication token.");
  const user = await findUserByUnionId(claim.unionId);
  if (!user) throw Errors.forbidden("User not found. Please re-login.");
  return user;
}

export function createLoginHandler() {
  return async (c: Context) => {
    if (env.authProvider === "oidc") {
      const { createOidcLoginHandler } = await import("./auth/oidc");
      return createOidcLoginHandler()(c);
    }
    const redirectUri = `${new URL(c.req.url).origin}${c.req.path.replace(/\/api\/auth\/login$/, "/api/oauth/callback")}`;
    const state = Buffer.from(redirectUri).toString("base64");
    const url = new URL(`${env.kimiAuthUrl}/api/oauth/authorize`);
    url.searchParams.set("client_id", env.appId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "profile");
    url.searchParams.set("state", state);
    return c.redirect(url.toString(), 302);
  };
}

export function createOAuthCallbackHandler() {
  return async (c: Context) => {
    if (env.authProvider === "oidc") {
      const { createOidcCallbackHandler } = await import("./auth/oidc");
      return createOidcCallbackHandler()(c);
    }
    const { createOAuthCallbackHandler: createKimiCallback } = await import("./kimi/auth");
    return createKimiCallback()(c);
  };
}
