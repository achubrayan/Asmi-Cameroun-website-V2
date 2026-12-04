import { afterEach, describe, expect, it } from "vitest";
import { findLegacyRedirect, resetLegacyRedirectCacheForTests } from "./routes/public";

afterEach(() => resetLegacyRedirectCacheForTests());

describe("legacy redirect resilience", () => {
  it("keeps the last known redirect during a temporary database failure", async () => {
    let unavailable = false;
    const load = async () => {
      if (unavailable) throw new Error("Test-only redirect store outage");
      return [{ legacyPath: "/old-about", destination: "/en/about" }];
    };

    expect(await findLegacyRedirect("/old-about", load)).toBe("/en/about");
    unavailable = true;
    expect(await findLegacyRedirect("/old-about", load)).toBe("/en/about");
  });

  it("returns a bounded cache miss instead of throwing when no redirect cache exists", async () => {
    let attempts = 0;
    const load = async () => {
      attempts += 1;
      throw new Error("Test-only redirect store outage");
    };

    await expect(findLegacyRedirect("/en/not-a-real-page", load)).resolves.toBeUndefined();
    await expect(findLegacyRedirect("/en/not-a-real-page/index.html", load)).resolves.toBeUndefined();
    expect(attempts).toBe(1);
  });
});
