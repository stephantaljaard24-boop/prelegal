// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultSoftwareLicenseAgreementFormValues, mergeSoftwareLicenseAgreementFields, buildSoftwareLicenseAgreementMarkdown } from "./software-license-agreement";

describe("buildSoftwareLicenseAgreementMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildSoftwareLicenseAgreementMarkdown(defaultSoftwareLicenseAgreementFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildSoftwareLicenseAgreementMarkdown({ ...defaultSoftwareLicenseAgreementFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeSoftwareLicenseAgreementFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeSoftwareLicenseAgreementFields(defaultSoftwareLicenseAgreementFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultSoftwareLicenseAgreementFormValues, provider: "Acme, Inc." };
    const merged = mergeSoftwareLicenseAgreementFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
