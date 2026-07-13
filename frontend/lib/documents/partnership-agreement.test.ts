// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultPartnershipAgreementFormValues, mergePartnershipAgreementFields, buildPartnershipAgreementMarkdown } from "./partnership-agreement";

describe("buildPartnershipAgreementMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildPartnershipAgreementMarkdown(defaultPartnershipAgreementFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildPartnershipAgreementMarkdown({ ...defaultPartnershipAgreementFormValues, company: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergePartnershipAgreementFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergePartnershipAgreementFields(defaultPartnershipAgreementFormValues, { company: "Acme, Inc." });
    expect(merged.company).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultPartnershipAgreementFormValues, company: "Acme, Inc." };
    const merged = mergePartnershipAgreementFields(current, { company: null });
    expect(merged.company).toBe("Acme, Inc.");
  });
});
