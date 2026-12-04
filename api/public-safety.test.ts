import { describe, expect, it } from "vitest";
import { PUBLIC_DATASET_SMALL_CELL_MINIMUM, suppressSmallDatasetCells } from "./public-router";
import { safeLocalPath, safeMediaPath } from "../src/lib/safe-content";

 describe("public aggregate and CMS rendering safeguards", () => {
  it("suppresses positive small groups before any public chart or export", () => {
    expect(PUBLIC_DATASET_SMALL_CELL_MINIMUM).toBe(5);
    expect(suppressSmallDatasetCells([{ label: "Unsafe small group", value: 4 }, { label: "Publishable aggregate", value: 5 }, { label: "Larger aggregate", value: 18 }, { label: "No reports", value: 0 }])).toEqual([{ label: "Publishable aggregate", value: 5 }, { label: "Larger aggregate", value: 18 }, { label: "No reports", value: 0 }]);
  });

  it("accepts only local language routes and approved local media paths", () => {
    expect(safeLocalPath("/en/about")).toBe("/en/about");
    expect(safeLocalPath("https://attacker.invalid", "/en")).toBe("/en");
    expect(safeLocalPath("//attacker.invalid", "/en")).toBe("/en");
    expect(safeMediaPath("/api/media/12")).toBe("/api/media/12");
    expect(safeMediaPath("javascript:alert(1)")).toBe("");
    expect(safeMediaPath("https://attacker.invalid/file")).toBe("");
  });
});
