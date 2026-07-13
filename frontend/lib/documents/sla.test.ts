// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultSlaFormValues, mergeSlaFields, buildSlaMarkdown } from "./sla";

describe("buildSlaMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildSlaMarkdown(defaultSlaFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildSlaMarkdown({ ...defaultSlaFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeSlaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeSlaFields(defaultSlaFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultSlaFormValues, provider: "Acme, Inc." };
    const merged = mergeSlaFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
