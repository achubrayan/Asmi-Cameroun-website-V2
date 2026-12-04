import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import * as client from "openid-client";
import { Session } from "@contracts/constants";
import { env } from "../lib/env";
import { getSessionCookieOptions } from "../lib/cookies";
import { signSessionToken } from "../kimi/session";
import { upsertUser } from "../queries/users";

const transactionCookie = "asmi_oidc_tx";
const transactionMaxAgeSeconds = 10 * 60;
let configurationPromise: Promise<client.Configuration> | undefined;

type Transaction = {
  verifier: string;
  state: string;
  nonce: string;
  returnTo: string;
  expiresAt: number;
};

function oidcSettings() {
  const issuer = process.env.OIDC_ISSUER;
  const clientId = process.env.OIDC_CLIENT_ID;
  const clientSecret = process.env.OIDC_CLIENT_SECRET;
  if (!issuer || !clientId || !clientSecret) throw new Error("OIDC_ISSUER, OIDC_CLIENT_ID and OIDC_CLIENT_SECRET are required.");
  const parsed = new URL(issuer);
  if (parsed.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(parsed.hostname)) throw new Error("OIDC_ISSUER must use HTTPS.");
  return { issuer: parsed, clientId, clientSecret };
}

function configuration() {
  const settings = oidcSettings();
  configurationPromise ??= client.discovery(settings.issuer, settings.clientId, settings.clientSecret, undefined, {
    execute: settings.issuer.protocol === "http:" && ["localhost", "127.0.0.1"].includes(settings.issuer.hostname)
      ? [client.allowInsecureRequests]
      : [],
  });
  return configurationPromise;
}

function encode(value: object) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function signature(payload: string) {
  return createHmac("sha256", env.appSecret).update(payload).digest("base64url");
}

function sealTransaction(transaction: Transaction) {
  const payload = encode(transaction);
  return `${payload}.${signature(payload)}`;
}

function openTransaction(value: string | undefined): Transaction | null {
  if (!value) return null;
  const [payload, supplied] = value.split(".");
  if (!payload || !supplied) return null;
  const expected = signature(payload);
  const left = Buffer.from(supplied);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Transaction;
    if (!parsed.verifier || !parsed.state || !parsed.nonce || parsed.expiresAt < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function safeReturnTo(value: string | undefined) {
  return value?.startsWith("/admin") && !value.startsWith("//") ? value : "/admin";
}

function setTransactionCookie(c: Context, value: string) {
  setCookie(c, transactionCookie, value, {
    ...getSessionCookieOptions(c.req.raw.headers),
    maxAge: transactionMaxAgeSeconds,
    path: "/",
  });
}

function clearTransactionCookie(c: Context) {
  deleteCookie(c, transactionCookie, { path: "/" });
}

export function createOidcLoginHandler() {
  return async (c: Context) => {
    try {
      const config = await configuration();
      const verifier = client.randomPKCECodeVerifier();
      const challenge = await client.calculatePKCECodeChallenge(verifier);
      const state = client.randomState();
      const nonce = client.randomNonce();
      const transaction: Transaction = {
        verifier, state, nonce, returnTo: safeReturnTo(c.req.query("returnTo")), expiresAt: Date.now() + transactionMaxAgeSeconds * 1000,
      };
      setTransactionCookie(c, sealTransaction(transaction));
      const redirectUri = `${new URL(c.req.url).origin}/api/oauth/callback`;
      const url = client.buildAuthorizationUrl(config, {
        redirect_uri: redirectUri,
        scope: "openid profile email",
        code_challenge: challenge,
        code_challenge_method: "S256",
        state,
        nonce,
      });
      return c.redirect(url.href, 302);
    } catch (error) {
      console.error("[OIDC] Login initialisation failed", error instanceof Error ? error.message : String(error));
      return c.redirect("/login?error=authentication_configuration", 302);
    }
  };
}

export function createOidcCallbackHandler() {
  return async (c: Context) => {
    clearTransactionCookie(c);
    if (c.req.query("error")) return c.redirect("/login?error=authentication_denied", 302);
    const transaction = openTransaction(getCookie(c, transactionCookie));
    if (!transaction) return c.redirect("/login?error=authentication_expired", 302);
    try {
      const config = await configuration();
      const tokens = await client.authorizationCodeGrant(config, new URL(c.req.url), {
        pkceCodeVerifier: transaction.verifier,
        expectedState: transaction.state,
        expectedNonce: transaction.nonce,
      });
      const claims = tokens.claims();
      if (!claims?.sub) throw new Error("The identity provider did not return a subject claim.");
      const email = typeof claims.email === "string" ? claims.email.trim().toLowerCase() : "";
      const verified = claims.email_verified === true || claims.email_verified === "true";
      if (!email || !verified) throw new Error("A verified organisational email is required.");
      const allowedDomain = (process.env.OIDC_ALLOWED_DOMAIN ?? "").trim().toLowerCase();
      if (allowedDomain && !email.endsWith(`@${allowedDomain}`)) throw new Error("This email domain is not authorised.");
      const { issuer } = oidcSettings();
      const unionId = `oidc:${createHash("sha256").update(`${issuer.href}|${claims.sub}`).digest("hex")}`;
      await upsertUser({
        unionId,
        name: typeof claims.name === "string" ? claims.name : email,
        email,
        avatar: typeof claims.picture === "string" ? claims.picture : null,
        lastSignInAt: new Date(),
      });
      const token = await signSessionToken({ unionId, clientId: process.env.OIDC_CLIENT_ID ?? "oidc" });
      setCookie(c, Session.cookieName, token, {
        ...getSessionCookieOptions(c.req.raw.headers),
        maxAge: Session.maxAgeMs / 1000,
      });
      return c.redirect(transaction.returnTo, 302);
    } catch (error) {
      console.error("[OIDC] Callback failed", error instanceof Error ? error.message : String(error));
      return c.redirect("/login?error=authentication_failed", 302);
    }
  };
}

export const oidcInternals = { sealTransaction, openTransaction, safeReturnTo };
