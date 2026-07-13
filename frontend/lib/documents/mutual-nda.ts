import { fallback } from "./generic-cover-page";
import { mergeValue } from "./merge-helpers";
import { STANDARD_TERMS_TEMPLATE } from "./mutual-nda-template";

export interface PartyDetails {
  company: string;
  printName: string;
  title: string;
  noticeAddress: string;
  signatureName: string;
  date: string;
}

export interface NdaFormValues {
  purpose: string;
  effectiveDate: string;
  mndaTermType: "expires" | "perpetual";
  mndaTermYears: string;
  confidentialityTermType: "years" | "perpetual";
  confidentialityTermYears: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
  party1: PartyDetails;
  party2: PartyDetails;
}

const emptyParty: PartyDetails = {
  company: "",
  printName: "",
  title: "",
  noticeAddress: "",
  signatureName: "",
  date: "",
};

export const defaultNdaFormValues: NdaFormValues = {
  purpose: "Evaluating whether to enter into a business relationship with the other party.",
  effectiveDate: "",
  mndaTermType: "expires",
  mndaTermYears: "1",
  confidentialityTermType: "years",
  confidentialityTermYears: "1",
  governingLaw: "",
  jurisdiction: "",
  modifications: "",
  party1: { ...emptyParty },
  party2: { ...emptyParty },
};

export type PartyFieldsExtraction = Partial<PartyDetails>;

export type NdaFieldsExtraction = {
  [K in keyof NdaFormValues]?: NdaFormValues[K] extends PartyDetails
    ? PartyFieldsExtraction | null
    : NdaFormValues[K] | null;
};

function mergeParty(current: PartyDetails, incoming: PartyFieldsExtraction | null | undefined): PartyDetails {
  if (!incoming) return current;
  return {
    company: mergeValue(current.company, incoming.company),
    printName: mergeValue(current.printName, incoming.printName),
    title: mergeValue(current.title, incoming.title),
    noticeAddress: mergeValue(current.noticeAddress, incoming.noticeAddress),
    signatureName: mergeValue(current.signatureName, incoming.signatureName),
    date: mergeValue(current.date, incoming.date),
  };
}

export function mergeNdaFields(current: NdaFormValues, fields: NdaFieldsExtraction): NdaFormValues {
  return {
    purpose: mergeValue(current.purpose, fields.purpose),
    effectiveDate: mergeValue(current.effectiveDate, fields.effectiveDate),
    mndaTermType: mergeValue(current.mndaTermType, fields.mndaTermType),
    mndaTermYears: mergeValue(current.mndaTermYears, fields.mndaTermYears),
    confidentialityTermType: mergeValue(current.confidentialityTermType, fields.confidentialityTermType),
    confidentialityTermYears: mergeValue(current.confidentialityTermYears, fields.confidentialityTermYears),
    governingLaw: mergeValue(current.governingLaw, fields.governingLaw),
    jurisdiction: mergeValue(current.jurisdiction, fields.jurisdiction),
    modifications: mergeValue(current.modifications, fields.modifications),
    party1: mergeParty(current.party1, fields.party1),
    party2: mergeParty(current.party2, fields.party2),
  };
}

/** Markdown table cells can't contain raw pipes or newlines. */
function tableCell(value: string): string {
  return fallback(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function mndaTermSummary(values: NdaFormValues): string {
  return values.mndaTermType === "perpetual"
    ? "MNDA Term (continues until terminated in accordance with the terms of the MNDA)"
    : `MNDA Term (expires ${fallback(values.mndaTermYears)} year(s) from Effective Date)`;
}

function confidentialityTermSummary(values: NdaFormValues): string {
  return values.confidentialityTermType === "perpetual"
    ? "Term of Confidentiality (in perpetuity)"
    : `Term of Confidentiality (${fallback(
        values.confidentialityTermYears,
      )} year(s) from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws)`;
}

function checkbox(checked: boolean): string {
  return checked ? "[x]" : "[ ]";
}

export function buildCoverPageMarkdown(values: NdaFormValues): string {
  const expires = values.mndaTermType === "expires";
  const confidentialityYears = values.confidentialityTermType === "years";

  return `# Mutual Non-Disclosure Agreement

## USING THIS MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement (the “MNDA”) consists of: (1) this Cover Page (“**Cover Page**”) and (2) the Common Paper Mutual NDA Standard Terms Version 1.0 (“**Standard Terms**”) identical to those posted at [commonpaper.com/standards/mutual-nda/1.0](https://commonpaper.com/standards/mutual-nda/1.0). Any modifications of the Standard Terms should be made on the Cover Page, which will control over conflicts with the Standard Terms.

### Purpose

${fallback(values.purpose)}

### Effective Date

${fallback(values.effectiveDate)}

### MNDA Term

- ${checkbox(expires)} Expires ${fallback(values.mndaTermYears)} year(s) from Effective Date.
- ${checkbox(!expires)} Continues until terminated in accordance with the terms of the MNDA.

### Term of Confidentiality

- ${checkbox(confidentialityYears)} ${fallback(
    values.confidentialityTermYears,
  )} year(s) from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.
- ${checkbox(!confidentialityYears)} In perpetuity.

### Governing Law & Jurisdiction

Governing Law: ${fallback(values.governingLaw)}

Jurisdiction: ${fallback(values.jurisdiction)}

### MNDA Modifications

${values.modifications.trim().length > 0 ? values.modifications.trim() : "None."}

By signing this Cover Page, each party agrees to enter into this MNDA as of the Effective Date.

|  | PARTY 1 | PARTY 2 |
| :--- | :---: | :---: |
| Signature | *${tableCell(values.party1.signatureName)}* | *${tableCell(values.party2.signatureName)}* |
| Print Name | ${tableCell(values.party1.printName)} | ${tableCell(values.party2.printName)} |
| Title | ${tableCell(values.party1.title)} | ${tableCell(values.party2.title)} |
| Company | ${tableCell(values.party1.company)} | ${tableCell(values.party2.company)} |
| Notice Address | ${tableCell(values.party1.noticeAddress)} | ${tableCell(values.party2.noticeAddress)} |
| Date | ${tableCell(values.party1.date)} | ${tableCell(values.party2.date)} |

Common Paper Mutual Non-Disclosure Agreement (Version 1.0) free to use under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
`;
}

export function buildStandardTermsMarkdown(values: NdaFormValues): string {
  return STANDARD_TERMS_TEMPLATE.replaceAll("{{PURPOSE}}", fallback(values.purpose))
    .replaceAll("{{EFFECTIVE_DATE}}", fallback(values.effectiveDate))
    .replaceAll("{{MNDA_TERM_SUMMARY}}", mndaTermSummary(values))
    .replaceAll("{{CONFIDENTIALITY_TERM_SUMMARY}}", confidentialityTermSummary(values))
    .replaceAll("{{GOVERNING_LAW}}", fallback(values.governingLaw))
    .replaceAll("{{JURISDICTION}}", fallback(values.jurisdiction));
}

export function buildFullNdaMarkdown(values: NdaFormValues): string {
  return `${buildCoverPageMarkdown(values)}\n\n---\n\n${buildStandardTermsMarkdown(values)}`;
}

export const MUTUAL_NDA_DEFINITION = {
  id: "Mutual-NDA",
  catalogName: "Mutual Non-Disclosure Agreement",
  defaultValues: defaultNdaFormValues,
  mergeFields: mergeNdaFields,
  buildMarkdown: buildFullNdaMarkdown,
};
