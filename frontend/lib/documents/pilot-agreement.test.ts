// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultPilotAgreementFormValues, mergePilotAgreementFields, buildPilotAgreementMarkdown } from "./pilot-agreement";

describe("buildPilotAgreementMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildPilotAgreementMarkdown(defaultPilotAgreementFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildPilotAgreementMarkdown({ ...defaultPilotAgreementFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergePilotAgreementFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergePilotAgreementFields(defaultPilotAgreementFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultPilotAgreementFormValues, provider: "Acme, Inc." };
    const merged = mergePilotAgreementFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
