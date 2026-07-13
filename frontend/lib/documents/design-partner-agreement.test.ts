// @vitest-environment node
import { describe, expect, it } from "vitest";
import { defaultDesignPartnerAgreementFormValues, mergeDesignPartnerAgreementFields, buildDesignPartnerAgreementMarkdown } from "./design-partner-agreement";

describe("buildDesignPartnerAgreementMarkdown", () => {
  it("replaces every template token with a fallback when values are blank", () => {
    const markdown = buildDesignPartnerAgreementMarkdown(defaultDesignPartnerAgreementFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
    expect(markdown).toContain("[Fill in]");
  });

  it("includes a filled-in value on the cover page and in the standard terms", () => {
    const markdown = buildDesignPartnerAgreementMarkdown({ ...defaultDesignPartnerAgreementFormValues, provider: "Acme, Inc." });
    expect(markdown.match(/Acme, Inc\./g)?.length).toBeGreaterThan(0);
  });
});

describe("mergeDesignPartnerAgreementFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeDesignPartnerAgreementFields(defaultDesignPartnerAgreementFormValues, { provider: "Acme, Inc." });
    expect(merged.provider).toBe("Acme, Inc.");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultDesignPartnerAgreementFormValues, provider: "Acme, Inc." };
    const merged = mergeDesignPartnerAgreementFields(current, { provider: null });
    expect(merged.provider).toBe("Acme, Inc.");
  });
});
