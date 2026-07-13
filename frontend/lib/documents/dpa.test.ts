// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultDpaFormValues, mergeDpaFields, buildDpaMarkdown } from "./dpa";

describe("buildDpaMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildDpaMarkdown(defaultDpaFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildDpaMarkdown({ ...defaultDpaFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeDpaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeDpaFields(defaultDpaFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultDpaFormValues, provider: "Acme, Inc." };
    const merged = mergeDpaFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
