import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { isSessionActive } from "./session-policy";
import { Session } from "@contracts/constants";
import type { User } from "@db/schema";

async function cookie(issuedAt: number) {
  const token = await new SignJWT({ sub: "session-policy-test" }).setProtectedHeader({ alg: "HS256" }).setIssuedAt(issuedAt).sign(new TextEncoder().encode("test-only"));
  return `${Session.cookieName}=${encodeURIComponent(token)}`;
}

const user = { id: 1, disabledAt: null, sessionRevokedAt: null } as User;

describe("ASMI-controlled session lifecycle", () => {
  it("accepts a current session after Kimi signature verification", async () => {
    const now = Date.now();
    expect(isSessionActive(user, await cookie(Math.floor(now / 1000)), now)).toBe(true);
  });

  it("rejects missing, malformed, expired and future-issued sessions", async () => {
    const now = Date.now();
    expect(isSessionActive(user, null, now)).toBe(false);
    expect(isSessionActive(user, `${Session.cookieName}=broken`, now)).toBe(false);
    expect(isSessionActive(user, await cookie(Math.floor((now - Session.maxAgeMs - 60_000) / 1000)), now)).toBe(false);
    expect(isSessionActive(user, await cookie(Math.floor((now + 120_000) / 1000)), now)).toBe(false);
  });

  it("rejects deactivated users and sessions issued at or before revocation", async () => {
    const now = Date.now();
    const issuedAt = Math.floor((now - 60_000) / 1000);
    const header = await cookie(issuedAt);
    expect(isSessionActive({ ...user, disabledAt: new Date(now - 1000) }, header, now)).toBe(false);
    expect(isSessionActive({ ...user, sessionRevokedAt: new Date(now - 30_000) }, header, now)).toBe(false);
  });
});
