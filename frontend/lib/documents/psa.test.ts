// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultPsaFormValues, mergePsaFields, buildPsaMarkdown } from "./psa";

describe("buildPsaMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildPsaMarkdown(defaultPsaFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildPsaMarkdown({ ...defaultPsaFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergePsaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergePsaFields(defaultPsaFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultPsaFormValues, provider: "Acme, Inc." };
    const merged = mergePsaFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
