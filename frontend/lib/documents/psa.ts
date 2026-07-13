import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./psa-template";

export interface PsaFormValues {
  provider: string;
  customer: string;
  effectiveDate: string;
  deliverable: string;
  rejectionPeriod: string;
  resubmissionPeriod: string;
  customerObligations: string;
  timeOfAssignment: string;
  customerPolicies: string;
  fees: string;
  paymentPeriod: string;
  sowTerm: string;
  securityPolicy: string;
  dpa: string;
  additionalWarranties: string;
  generalCapAmount: string;
  increasedCapAmount: string;
  increasedClaims: string;
  providerCoveredClaim: string;
  customerCoveredClaim: string;
  unlimitedClaims: string;
  insuranceMinimums: string;
  governingLaw: string;
  chosenCourts: string;
}

export const defaultPsaFormValues: PsaFormValues = {
  provider: "",
  customer: "",
  effectiveDate: "",
  deliverable: "",
  rejectionPeriod: "",
  resubmissionPeriod: "",
  customerObligations: "",
  timeOfAssignment: "",
  customerPolicies: "",
  fees: "",
  paymentPeriod: "",
  sowTerm: "",
  securityPolicy: "",
  dpa: "",
  additionalWarranties: "",
  generalCapAmount: "",
  increasedCapAmount: "",
  increasedClaims: "",
  providerCoveredClaim: "",
  customerCoveredClaim: "",
  unlimitedClaims: "",
  insuranceMinimums: "",
  governingLaw: "",
  chosenCourts: "",
};

const TOKEN_TO_FIELD: Record<string, keyof PsaFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  EFFECTIVE_DATE: "effectiveDate",
  DELIVERABLE: "deliverable",
  REJECTION_PERIOD: "rejectionPeriod",
  RESUBMISSION_PERIOD: "resubmissionPeriod",
  CUSTOMER_OBLIGATIONS: "customerObligations",
  TIME_OF_ASSIGNMENT: "timeOfAssignment",
  CUSTOMER_POLICIES: "customerPolicies",
  FEES: "fees",
  PAYMENT_PERIOD: "paymentPeriod",
  SOW_TERM: "sowTerm",
  SECURITY_POLICY: "securityPolicy",
  DPA: "dpa",
  ADDITIONAL_WARRANTIES: "additionalWarranties",
  GENERAL_CAP_AMOUNT: "generalCapAmount",
  INCREASED_CAP_AMOUNT: "increasedCapAmount",
  INCREASED_CLAIMS: "increasedClaims",
  PROVIDER_COVERED_CLAIM: "providerCoveredClaim",
  CUSTOMER_COVERED_CLAIM: "customerCoveredClaim",
  UNLIMITED_CLAIMS: "unlimitedClaims",
  INSURANCE_MINIMUMS: "insuranceMinimums",
  GOVERNING_LAW: "governingLaw",
  CHOSEN_COURTS: "chosenCourts",
};

export function mergePsaFields(
  current: PsaFormValues,
  incoming: Partial<Record<keyof PsaFormValues, string | null | undefined>>,
): PsaFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildPsaMarkdown(values: PsaFormValues): string {
  const coverPage = genericCoverPage("Professional Services Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Effective Date", value: values.effectiveDate },
    { label: "Deliverable", value: values.deliverable },
    { label: "Rejection Period", value: values.rejectionPeriod },
    { label: "Resubmission Period", value: values.resubmissionPeriod },
    { label: "Customer Obligations", value: values.customerObligations },
    { label: "Time Of Assignment", value: values.timeOfAssignment },
    { label: "Customer Policies", value: values.customerPolicies },
    { label: "Fees", value: values.fees },
    { label: "Payment Period", value: values.paymentPeriod },
    { label: "SOW Term", value: values.sowTerm },
    { label: "Security Policy", value: values.securityPolicy },
    { label: "DPA", value: values.dpa },
    { label: "Additional Warranties", value: values.additionalWarranties },
    { label: "General Cap Amount", value: values.generalCapAmount },
    { label: "Increased Cap Amount", value: values.increasedCapAmount },
    { label: "Increased Claims", value: values.increasedClaims },
    { label: "Provider Covered Claim", value: values.providerCoveredClaim },
    { label: "Customer Covered Claim", value: values.customerCoveredClaim },
    { label: "Unlimited Claims", value: values.unlimitedClaims },
    { label: "Insurance Minimums", value: values.insuranceMinimums },
    { label: "Governing Law", value: values.governingLaw },
    { label: "Chosen Courts", value: values.chosenCourts },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const PSA_DEFINITION = {
  id: "psa",
  catalogName: "Professional Services Agreement",
  defaultValues: defaultPsaFormValues,
  mergeFields: mergePsaFields,
  buildMarkdown: buildPsaMarkdown,
};
