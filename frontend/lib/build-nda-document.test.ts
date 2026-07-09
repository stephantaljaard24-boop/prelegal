// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  buildCoverPageMarkdown,
  buildFullNdaMarkdown,
  buildStandardTermsMarkdown,
} from "./build-nda-document";
import { defaultNdaFormValues, type NdaFormValues, type PartyDetails } from "./nda-types";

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
    // effectiveDate, governingLaw, jurisdiction, and 6 fields x 2 parties = 15 blanks.
    expect(markdown.match(/\[Fill in\]/g)?.length).toBe(15);
  });

  it("only trims whitespace, it does not treat whitespace-only input as filled", () => {
    const markdown = buildCoverPageMarkdown({
      ...defaultNdaFormValues,
      governingLaw: "   ",
    });
    expect(markdown).toContain("Governing Law: [Fill in]");
  });

  it("renders 'None.' when modifications is blank", () => {
    const markdown = buildCoverPageMarkdown(defaultNdaFormValues);
    expect(markdown).toContain("### MNDA Modifications\n\nNone.");
  });

  it("renders trimmed modifications text when provided", () => {
    const markdown = buildCoverPageMarkdown({
      ...defaultNdaFormValues,
      modifications: "  Section 9 replaced with arbitration clause.  ",
    });
    expect(markdown).toContain(
      "### MNDA Modifications\n\nSection 9 replaced with arbitration clause.",
    );
  });

  it.each([
    ["expires", "- [x] Expires", "- [ ] Continues until terminated"],
    ["perpetual", "- [ ] Expires", "- [x] Continues until terminated"],
  ] as const)("checks the correct MNDA term box for %s", (mndaTermType, expected, notExpected) => {
    const markdown = buildCoverPageMarkdown({ ...defaultNdaFormValues, mndaTermType });
    expect(markdown).toContain(expected);
    expect(markdown).toContain(notExpected);
  });

  it.each([
    ["years", "- [x]", "- [ ] In perpetuity."],
    ["perpetual", "- [ ]", "- [x] In perpetuity."],
  ] as const)(
    "checks the correct confidentiality term box for %s",
    (confidentialityTermType, expectedYearsPrefix, expectedPerpetuityLine) => {
      const markdown = buildCoverPageMarkdown({
        ...defaultNdaFormValues,
        confidentialityTermType,
      });
      const yearsLine = markdown
        .split("\n")
        .find((l) => l.includes("year(s) from Effective Date, but in the case of trade secrets"));
      expect(yearsLine?.startsWith(expectedYearsPrefix)).toBe(true);
      expect(markdown).toContain(expectedPerpetuityLine);
    },
  );

  it("escapes pipe characters and strips newlines in table cells", () => {
    const markdown = buildCoverPageMarkdown({
      ...defaultNdaFormValues,
      party1: {
        ...filledParty,
        company: "Acme | Sons\nSubsidiary",
      },
    });
    expect(markdown).toContain("Acme \\| Sons Subsidiary");
    expect(markdown).not.toContain("Acme | Sons\nSubsidiary");
  });

  it("produces a well-formed markdown table row per party field", () => {
    const markdown = buildCoverPageMarkdown(filledValues);
    const tableLines = markdown.split("\n").filter((line) => line.startsWith("|"));
    // header separator + 6 data rows + header row
    expect(tableLines.length).toBe(8);
    for (const line of tableLines) {
      const cellCount = line.split("|").length;
      expect(cellCount).toBeGreaterThanOrEqual(4);
    }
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

  it("describes a perpetual MNDA term without referencing years", () => {
    const markdown = buildStandardTermsMarkdown({
      ...defaultNdaFormValues,
      mndaTermType: "perpetual",
    });
    expect(markdown).toContain(
      "MNDA Term (continues until terminated in accordance with the terms of the MNDA)",
    );
    expect(markdown).not.toContain("year(s) from Effective Date)");
  });

  it("describes a fixed confidentiality term with the trade-secret carveout", () => {
    const markdown = buildStandardTermsMarkdown({
      ...defaultNdaFormValues,
      confidentialityTermType: "years",
      confidentialityTermYears: "4",
    });
    expect(markdown).toContain(
      "Term of Confidentiality (4 year(s) from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws)",
    );
  });

  it("describes a perpetual confidentiality term", () => {
    const markdown = buildStandardTermsMarkdown({
      ...defaultNdaFormValues,
      confidentialityTermType: "perpetual",
    });
    expect(markdown).toContain("Term of Confidentiality (in perpetuity)");
  });

  it("substitutes governing law in both occurrences of the governing-law clause", () => {
    const markdown = buildStandardTermsMarkdown({
      ...defaultNdaFormValues,
      governingLaw: "Texas",
    });
    expect(markdown).toContain("the laws of the State of Texas");
    expect(markdown).toContain("conflict of laws provisions of such Texas");
  });

  it("substitutes jurisdiction in every occurrence of the jurisdiction clause", () => {
    const markdown = buildStandardTermsMarkdown({
      ...defaultNdaFormValues,
      jurisdiction: "Austin, TX",
    });
    const occurrences = markdown.split("Austin, TX").length - 1;
    expect(occurrences).toBe(2);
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
