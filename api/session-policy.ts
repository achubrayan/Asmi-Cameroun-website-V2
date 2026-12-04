import { decodeJwt } from "jose";
import { Session } from "@contracts/constants";
import type { User } from "@db/schema";

/** Applied after Kimi's signature verification; adds ASMI-controlled lifecycle policy. */
export function isSessionActive(user: User, cookieHeader: string | null, now = Date.now()) {
  if (user.disabledAt) return false;
  const match = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${Session.cookieName}=([^;]+)`));
  if (!match) return false;
  try {
    const claims = decodeJwt(decodeURIComponent(match[1]));
    const issuedAtMs = Number(claims.iat ?? 0) * 1000;
    if (!issuedAtMs || now - issuedAtMs > Session.maxAgeMs || issuedAtMs > now + 60_000) return false;
    if (user.sessionRevokedAt && issuedAtMs <= user.sessionRevokedAt.getTime()) return false;
    return true;
  } catch {
    return false;
  }
}
