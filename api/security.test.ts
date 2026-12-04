import { describe, expect, it } from "vitest";
import { assertSameOrigin, rateLimit } from "./security";

describe("public request security", () => {
  it("accepts matching origins and rejects missing, malformed and cross-origin requests", () => {
    expect(() => assertSameOrigin(new Request("https://asmi.example/en/contact", {
      method: "POST",
      headers: { host: "asmi.example", origin: "https://asmi.example" },
    }))).not.toThrow();
    for (const headers of [
      { host: "asmi.example" },
      { host: "asmi.example", origin: "not-a-url" },
      { host: "asmi.example", origin: "https://attacker.example" },
    ]) {
      expect(() => assertSameOrigin(new Request("https://asmi.example/en/contact", { method: "POST", headers })))
        .toThrowError(expect.objectContaining({ code: "FORBIDDEN" }));
    }
  });

  it("enforces a fixed-window limit independently for each scope and address", () => {
    const request = (ip: string) => new Request("https://asmi.example/en/contact", {
      method: "POST",
      headers: { "x-forwarded-for": `${ip}, 10.0.0.1` },
    });
    const scope = `security-test-${Date.now()}`;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      expect(() => rateLimit(request("198.51.100.23"), scope, 3, 60_000)).not.toThrow();
    }
    expect(() => rateLimit(request("198.51.100.23"), scope, 3, 60_000))
      .toThrowError(expect.objectContaining({ code: "TOO_MANY_REQUESTS" }));
    expect(() => rateLimit(request("198.51.100.24"), scope, 3, 60_000)).not.toThrow();
    expect(() => rateLimit(request("198.51.100.23"), `${scope}-other`, 3, 60_000)).not.toThrow();
  });
});
