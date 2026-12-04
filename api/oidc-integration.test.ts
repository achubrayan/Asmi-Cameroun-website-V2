import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type Server } from "node:http";
import { createHash, randomUUID } from "node:crypto";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { eq } from "drizzle-orm";

const ownerEmail = "owner@example.invalid";
const clientId = "asmi-test-client";
let server: Server;
let issuer = "";
let app: typeof import("./app").default;
let getDb: typeof import("./queries/connection").getDb;
let users: typeof import("@db/schema").users;
let unionId = "";
let privateKey: Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];
let publicJwk: Record<string, unknown>;
let nonce = "";

beforeAll(async () => {
  process.env.AUTH_PROVIDER = "oidc";
  process.env.OIDC_CLIENT_ID = clientId;
  process.env.OIDC_CLIENT_SECRET = "test-only-client-secret";
  process.env.OIDC_ALLOWED_DOMAIN = "example.invalid";
  process.env.OWNER_EMAIL = ownerEmail;
  process.env.EMAIL_TRANSPORT = "disabled";
  const pair = await generateKeyPair("RS256");
  privateKey = pair.privateKey;
  publicJwk = { ...(await exportJWK(pair.publicKey)), kid: "asmi-test-key", alg: "RS256", use: "sig" };

  server = createServer(async (req, res) => {
    if (req.url === "/.well-known/openid-configuration") {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({
        issuer,
        authorization_endpoint: `${issuer}authorize`,
        token_endpoint: `${issuer}token`,
        jwks_uri: `${issuer}jwks`,
        response_types_supported: ["code"],
        grant_types_supported: ["authorization_code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        token_endpoint_auth_methods_supported: ["client_secret_basic"],
        code_challenge_methods_supported: ["S256"],
      }));
      return;
    }
    if (req.url === "/jwks") {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ keys: [publicJwk] }));
      return;
    }
    if (req.url === "/token" && req.method === "POST") {
      for await (const chunk of req) { void chunk; }
      const now = Math.floor(Date.now() / 1000);
      const idToken = await new SignJWT({
        sub: "institutional-owner-subject", name: "ASMI Test Owner", email: ownerEmail, email_verified: true, nonce,
      }).setProtectedHeader({ alg: "RS256", kid: "asmi-test-key" })
        .setIssuer(issuer).setAudience(clientId).setIssuedAt(now).setExpirationTime(now + 300).sign(privateKey);
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ access_token: "test-only-access-token", token_type: "Bearer", expires_in: 300, id_token: idToken }));
      return;
    }
    res.statusCode = 404;
    res.end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("OIDC test server did not start.");
  issuer = `http://127.0.0.1:${address.port}/`;
  process.env.OIDC_ISSUER = issuer;
  unionId = `oidc:${createHash("sha256").update(`${issuer}|institutional-owner-subject`).digest("hex")}`;

  ({ default: app } = await import("./app"));
  ({ getDb } = await import("./queries/connection"));
  ({ users } = await import("@db/schema"));
  await getDb().delete(users).where(eq(users.unionId, unionId));
});

afterAll(async () => {
  if (getDb && unionId) await getDb().delete(users).where(eq(users.unionId, unionId));
  if (server) await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

describe("ASMI-controlled OIDC login", () => {
  it("uses discovery, PKCE, state, nonce and a verified email to create an auditable staff session", async () => {
    const login = await app.fetch(new Request("http://asmi.test/api/auth/login?returnTo=%2Fadmin", { headers: { host: "asmi.test" } }));
    expect(login.status).toBe(302);
    const transactionCookie = login.headers.get("set-cookie")?.split(";")[0];
    expect(transactionCookie).toContain("asmi_oidc_tx=");
    const authorization = new URL(login.headers.get("location") ?? "");
    expect(authorization.origin).toBe(new URL(issuer).origin);
    expect(authorization.searchParams.get("code_challenge_method")).toBe("S256");
    expect(authorization.searchParams.get("code_challenge")).toBeTruthy();
    const state = authorization.searchParams.get("state");
    nonce = authorization.searchParams.get("nonce") ?? "";
    expect(state).toBeTruthy();
    expect(nonce).toBeTruthy();

    const callback = await app.fetch(new Request(`http://asmi.test/api/oauth/callback?code=${randomUUID()}&state=${encodeURIComponent(state ?? "")}`, {
      headers: { host: "asmi.test", cookie: transactionCookie ?? "" },
    }));
    expect(callback.status).toBe(302);
    expect(callback.headers.get("location")).toBe("/admin");
    const cookies = callback.headers.getSetCookie();
    const session = cookies.find((value) => value.startsWith("kimi_sid="))?.split(";")[0];
    expect(session).toBeTruthy();

    const me = await app.fetch(new Request("http://asmi.test/api/trpc/auth.me", { headers: { host: "asmi.test", cookie: session ?? "" } }));
    expect(me.status).toBe(200);
    const body = await me.text();
    expect(body).toContain(ownerEmail);
    expect(body).toContain("super_admin");
    const stored = await getDb().query.users.findFirst({ where: eq(users.unionId, unionId) });
    expect(stored?.email).toBe(ownerEmail);
    expect(stored?.role).toBe("admin");
    expect(stored?.lastSignInAt).toBeTruthy();
  });

  it("rejects a callback without its signed, unexpired transaction cookie", async () => {
    const callback = await app.fetch(new Request("http://asmi.test/api/oauth/callback?code=untrusted&state=untrusted", { headers: { host: "asmi.test" } }));
    expect(callback.status).toBe(302);
    expect(callback.headers.get("location")).toBe("/login?error=authentication_expired");
  });
});
