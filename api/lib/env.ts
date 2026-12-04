import { oauthEndpoints } from "./oauth-env";
import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

const authProvider = (process.env.AUTH_PROVIDER ?? "kimi").toLowerCase();
if (!["kimi", "oidc"].includes(authProvider)) throw new Error("AUTH_PROVIDER must be 'kimi' or 'oidc'.");
const appSecret = process.env.AUTH_SECRET || required("APP_SECRET");
if (!appSecret && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET or APP_SECRET is required.");

const publicOriginValue = (process.env.PUBLIC_ORIGIN ?? "https://asmi-cameroun.org").replace(/\/+$/, "");
const parsedPublicOrigin = new URL(publicOriginValue);
if (parsedPublicOrigin.origin !== publicOriginValue || parsedPublicOrigin.username || parsedPublicOrigin.password) {
  throw new Error("PUBLIC_ORIGIN must be an exact HTTPS origin without a path, query, fragment or credentials.");
}
if (process.env.NODE_ENV === "production" && parsedPublicOrigin.protocol !== "https:") {
  throw new Error("PUBLIC_ORIGIN must use HTTPS in production.");
}

export const env = {
  authProvider,
  appId: authProvider === "kimi" ? required("APP_ID") : process.env.APP_ID ?? "asmi-independent",
  appSecret,
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),
  publicOrigin: parsedPublicOrigin.origin,
  kimiAuthUrl: oauthEndpoints.KIMI_AUTH_URL ?? (authProvider === "kimi" ? required("KIMI_AUTH_URL") : process.env.KIMI_AUTH_URL ?? ""),
  kimiOpenUrl: oauthEndpoints.KIMI_OPEN_URL ?? (authProvider === "kimi" ? required("KIMI_OPEN_URL") : process.env.KIMI_OPEN_URL ?? ""),
  ownerUnionId: process.env.OWNER_UNION_ID ?? "",
  ownerEmail: (process.env.OWNER_EMAIL ?? "").trim().toLowerCase(),
};
