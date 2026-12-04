import { describe, expect, it } from "vitest";
import { pageByPath, translatedPath } from "./site";

describe("bilingual routes", () => {
  it("maps equivalent static institutional pages", () => {
    expect(translatedPath("fr", "/en/about")).toBe("/fr/a-propos");
    expect(translatedPath("en", "/fr/recherche")).toBe("/en/research");
    expect(pageByPath("fr", "informations-juridiques")?.key).toBe("legal");
  });

  it("preserves public utility destinations", () => {
    expect(translatedPath("fr", "/en/search")).toBe("/fr/search");
    expect(translatedPath("en", "/fr/check")).toBe("/en/check");
  });

  it("uses a safe listing fallback until a dynamic translation is resolved", () => {
    expect(translatedPath("fr", "/en/news/a-real-record")).toBe("/fr/actualites");
    expect(translatedPath("en", "/fr/ressources/un-guide")).toBe("/en/resources");
  });
});
