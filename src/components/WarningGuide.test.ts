import { describe, expect, it } from "vitest";
import { warningQuestions, warningResult } from "./WarningGuide";

const answers = (answer: "yes" | "no" | "unsure") => Object.fromEntries(warningQuestions.map((question) => [question.id, answer]));

describe("warning-sign guide", () => {
  it("distinguishes a uniformly safe response from unverified employer identity", () => {
    expect(warningResult({})).toEqual({ score: 0, answered: 0, level: "low" });
    expect(warningResult({ ...answers("no"), identity: "yes", contract: "yes" })).toEqual({ score: 0, answered: 8, level: "low" });
    expect(warningResult(answers("no")).level).toBe("pause");
  });

  it("scores payment, pressure, document control and unsafe disclosures as high concern", () => {
    expect(warningResult(answers("yes")).level).toBe("high");
    expect(warningResult({ payment: "yes", pressure: "yes", codes: "yes" })).toEqual({ score: 6, answered: 3, level: "high" });
  });

  it("treats uncertainty as a reason to pause, not as proof", () => {
    expect(warningResult({ payment: "unsure" })).toEqual({ score: 1, answered: 1, level: "low" });
    expect(warningResult({ payment: "unsure", identity: "unsure" })).toEqual({ score: 2, answered: 2, level: "pause" });
  });

  it("keeps all questions browser-local and requires no personal identifier", () => {
    expect(warningQuestions).toHaveLength(8);
    expect(warningQuestions.every((question) => !/name|email|phone|passport number/i.test(question.en))).toBe(true);
  });
});
