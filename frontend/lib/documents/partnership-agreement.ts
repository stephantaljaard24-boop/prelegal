import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./partnership-agreement-template";

export interface PartnershipAgreementFormValues {
  company: string;
  partner: string;
  effectiveDate: string;
  endDate: string;
  obligations: string;
  territory: string;
  brandGuidelines: string;
  paymentProcess: string;
  paymentSchedule: string;
  dpa: string;
  additionalWarranties: string;
  generalCapAmount: string;
  increasedCapAmount: string;
  increasedClaims: string;
  companyCoveredClaim: string;
  partnerCoveredClaim: string;
  unlimitedClaims: string;
  governingLaw: string;
  chosenCourts: string;
}

export const defaultPartnershipAgreementFormValues: PartnershipAgreementFormValues = {
  company: "",
  partner: "",
  effectiveDate: "",
  endDate: "",
  obligations: "",
  territory: "",
  brandGuidelines: "",
  paymentProcess: "",
  paymentSchedule: "",
  dpa: "",
  additionalWarranties: "",
  generalCapAmount: "",
  increasedCapAmount: "",
  increasedClaims: "",
  companyCoveredClaim: "",
  partnerCoveredClaim: "",
  unlimitedClaims: "",
  governingLaw: "",
  chosenCourts: "",
};

const TOKEN_TO_FIELD: Record<string, keyof PartnershipAgreementFormValues> = {
  COMPANY: "company",
  PARTNER: "partner",
  EFFECTIVE_DATE: "effectiveDate",
  END_DATE: "endDate",
  OBLIGATIONS: "obligations",
  TERRITORY: "territory",
  BRAND_GUIDELINES: "brandGuidelines",
  PAYMENT_PROCESS: "paymentProcess",
  PAYMENT_SCHEDULE: "paymentSchedule",
  DPA: "dpa",
  ADDITIONAL_WARRANTIES: "additionalWarranties",
  GENERAL_CAP_AMOUNT: "generalCapAmount",
  INCREASED_CAP_AMOUNT: "increasedCapAmount",
  INCREASED_CLAIMS: "increasedClaims",
  COMPANY_COVERED_CLAIM: "companyCoveredClaim",
  PARTNER_COVERED_CLAIM: "partnerCoveredClaim",
  UNLIMITED_CLAIMS: "unlimitedClaims",
  GOVERNING_LAW: "governingLaw",
  CHOSEN_COURTS: "chosenCourts",
};

export function mergePartnershipAgreementFields(
  current: PartnershipAgreementFormValues,
  incoming: Partial<Record<keyof PartnershipAgreementFormValues, string | null | undefined>>,
): PartnershipAgreementFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildPartnershipAgreementMarkdown(values: PartnershipAgreementFormValues): string {
  const coverPage = genericCoverPage("Partnership Agreement", [
    { label: "Company", value: values.company },
    { label: "Partner", value: values.partner },
    { label: "Effective Date", value: values.effectiveDate },
    { label: "End Date", value: values.endDate },
    { label: "Obligations", value: values.obligations },
    { label: "Territory", value: values.territory },
    { label: "Brand Guidelines", value: values.brandGuidelines },
    { label: "Payment Process", value: values.paymentProcess },
    { label: "Payment Schedule", value: values.paymentSchedule },
    { label: "DPA", value: values.dpa },
    { label: "Additional Warranties", value: values.additionalWarranties },
    { label: "General Cap Amount", value: values.generalCapAmount },
    { label: "Increased Cap Amount", value: values.increasedCapAmount },
    { label: "Increased Claims", value: values.increasedClaims },
    { label: "Company Covered Claim", value: values.companyCoveredClaim },
    { label: "Partner Covered Claim", value: values.partnerCoveredClaim },
    { label: "Unlimited Claims", value: values.unlimitedClaims },
    { label: "Governing Law", value: values.governingLaw },
    { label: "Chosen Courts", value: values.chosenCourts },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const PARTNERSHIP_AGREEMENT_DEFINITION = {
  id: "Partnership-Agreement",
  catalogName: "Partnership Agreement",
  defaultValues: defaultPartnershipAgreementFormValues,
  mergeFields: mergePartnershipAgreementFields,
  buildMarkdown: buildPartnershipAgreementMarkdown,
};
