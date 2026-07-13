import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./design-partner-agreement-template";

export interface DesignPartnerAgreementFormValues {
  provider: string;
  partner: string;
  program: string;
  term: string;
  fees: string;
  effectiveDate: string;
  governingLaw: string;
  chosenCourts: string;
  noticeAddress: string;
}

export const defaultDesignPartnerAgreementFormValues: DesignPartnerAgreementFormValues = {
  provider: "",
  partner: "",
  program: "",
  term: "",
  fees: "",
  effectiveDate: "",
  governingLaw: "",
  chosenCourts: "",
  noticeAddress: "",
};

const TOKEN_TO_FIELD: Record<string, keyof DesignPartnerAgreementFormValues> = {
  PROVIDER: "provider",
  PARTNER: "partner",
  PROGRAM: "program",
  TERM: "term",
  FEES: "fees",
  EFFECTIVE_DATE: "effectiveDate",
  GOVERNING_LAW: "governingLaw",
  CHOSEN_COURTS: "chosenCourts",
  NOTICE_ADDRESS: "noticeAddress",
};

export function mergeDesignPartnerAgreementFields(
  current: DesignPartnerAgreementFormValues,
  incoming: Partial<Record<keyof DesignPartnerAgreementFormValues, string | null | undefined>>,
): DesignPartnerAgreementFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildDesignPartnerAgreementMarkdown(values: DesignPartnerAgreementFormValues): string {
  const coverPage = genericCoverPage("Design Partner Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Partner", value: values.partner },
    { label: "Program", value: values.program },
    { label: "Term", value: values.term },
    { label: "Fees", value: values.fees },
    { label: "Effective Date", value: values.effectiveDate },
    { label: "Governing Law", value: values.governingLaw },
    { label: "Chosen Courts", value: values.chosenCourts },
    { label: "Notice Address", value: values.noticeAddress },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const DESIGN_PARTNER_AGREEMENT_DEFINITION = {
  id: "design-partner-agreement",
  catalogName: "Design Partner Agreement",
  defaultValues: defaultDesignPartnerAgreementFormValues,
  mergeFields: mergeDesignPartnerAgreementFields,
  buildMarkdown: buildDesignPartnerAgreementMarkdown,
};
