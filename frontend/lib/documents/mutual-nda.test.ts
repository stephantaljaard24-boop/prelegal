// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  buildCoverPageMarkdown,
  buildFullNdaMarkdown,
  buildStandardTermsMarkdown,
  defaultNdaFormValues,
  mergeNdaFields,
  type NdaFormValues,
  type PartyDetails,
} from "./mutual-nda";

const filledParty: PartyDetails = {
  company: "Acme, Inc.",
  printName: "Jane Doe",
  title: "General Counsel",
  noticeAddress: "legal@acme.com",
  signatureName: "Jane Doe",
  date: "January 1, 2026",
};

const filledValues: NdaFormValues = {
  purpose: "Evaluating a potential partnership.",
  effectiveDate: "January 1, 2026",
  mndaTermType: "expires",
  mndaTermYears: "2",
  confidentialityTermType: "years",
  confidentialityTermYears: "3",
  governingLaw: "Delaware",
  jurisdiction: "New Castle, DE",
  modifications: "",
  party1: filledParty,
  party2: { ...filledParty, company: "Beta LLC", printName: "John Roe" },
};

describe("buildCoverPageMarkdown", () => {
  it("fills in provided values", () => {
    const markdown = buildCoverPageMarkdown(filledValues);
    expect(markdown).toContain("Evaluating a potential partnership.");
    expect(markdown).toContain("Governing Law: Delaware");
    expect(markdown).toContain("Jurisdiction: New Castle, DE");
    expect(markdown).toContain("Acme, Inc.");
    expect(markdown).toContain("Beta LLC");
  });

  it("falls back to a placeholder for every blank field", () => {
    const markdown = buildCoverPageMarkdown(defaultNdaFormValues);
    expect(markdown).toContain("### Effective Date\n\n[Fill in]");
    expect(markdown).toContain("Governing Law: [Fill in]");
    expect(markdown).toContain("Jurisdiction: [Fill in]");
    expect(markdown.match(/\[Fill in\]/g)?.length).toBe(15);
  });

  it("renders 'None.' when modifications is blank", () => {
    const markdown = buildCoverPageMarkdown(defaultNdaFormValues);
    expect(markdown).toContain("### MNDA Modifications\n\nNone.");
  });
});

describe("buildStandardTermsMarkdown", () => {
  it("replaces every template token with fallback values when blank", () => {
    const markdown = buildStandardTermsMarkdown(defaultNdaFormValues);
    expect(markdown).not.toContain("{{");
    expect(markdown).not.toContain("}}");
  });

  it("substitutes the purpose in every occurrence within the template", () => {
    const markdown = buildStandardTermsMarkdown(filledValues);
    const occurrences = markdown.split("Evaluating a potential partnership.").length - 1;
    expect(occurrences).toBe(3);
  });

  it("describes an expiring MNDA term with the year count", () => {
    const markdown = buildStandardTermsMarkdown({
      ...defaultNdaFormValues,
      mndaTermType: "expires",
      mndaTermYears: "5",
    });
    expect(markdown).toContain("MNDA Term (expires 5 year(s) from Effective Date)");
  });
});

describe("buildFullNdaMarkdown", () => {
  it("concatenates the cover page and standard terms separated by a divider", () => {
    const full = buildFullNdaMarkdown(filledValues);
    const cover = buildCoverPageMarkdown(filledValues);
    const terms = buildStandardTermsMarkdown(filledValues);
    expect(full).toBe(`${cover}\n\n---\n\n${terms}`);
  });

  it("contains both the cover page heading and the standard terms heading", () => {
    const full = buildFullNdaMarkdown(defaultNdaFormValues);
    expect(full).toContain("# Mutual Non-Disclosure Agreement");
    expect(full).toContain("# Standard Terms");
  });
});

describe("mergeNdaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeNdaFields(defaultNdaFormValues, { governingLaw: "Delaware" });
    expect(merged.governingLaw).toBe("Delaware");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultNdaFormValues, governingLaw: "Delaware" };
    const merged = mergeNdaFields(current, { governingLaw: null });
    expect(merged.governingLaw).toBe("Delaware");
  });

  it("merges individual party fields without clobbering unmentioned ones", () => {
    const current = {
      ...defaultNdaFormValues,
      party1: { ...defaultNdaFormValues.party1, company: "Acme Inc." },
    };
    const merged = mergeNdaFields(current, { party1: { title: "CEO" } });
    expect(merged.party1.company).toBe("Acme Inc.");
    expect(merged.party1.title).toBe("CEO");
  });
});
