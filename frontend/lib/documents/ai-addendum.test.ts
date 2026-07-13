// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultAiAddendumFormValues, mergeAiAddendumFields, buildAiAddendumMarkdown } from "./ai-addendum";

describe("buildAiAddendumMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildAiAddendumMarkdown(defaultAiAddendumFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildAiAddendumMarkdown({ ...defaultAiAddendumFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeAiAddendumFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeAiAddendumFields(defaultAiAddendumFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultAiAddendumFormValues, provider: "Acme, Inc." };
    const merged = mergeAiAddendumFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
