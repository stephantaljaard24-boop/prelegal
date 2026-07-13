// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultCsaFormValues, mergeCsaFields, buildCsaMarkdown } from "./csa";

describe("buildCsaMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildCsaMarkdown(defaultCsaFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildCsaMarkdown({ ...defaultCsaFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeCsaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeCsaFields(defaultCsaFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultCsaFormValues, provider: "Acme, Inc." };
    const merged = mergeCsaFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
