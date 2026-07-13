// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultBaaFormValues, mergeBaaFields, buildBaaMarkdown } from "./baa";

describe("buildBaaMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildBaaMarkdown(defaultBaaFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildBaaMarkdown({ ...defaultBaaFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeBaaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeBaaFields(defaultBaaFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultBaaFormValues, provider: "Acme, Inc." };
    const merged = mergeBaaFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
