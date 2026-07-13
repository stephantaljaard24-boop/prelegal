import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./csa-template";

export interface CsaFormValues {
  provider: string;
  customer: string;
  effectiveDate: string;
  subscriptionPeriod: string;
  technicalSupport: string;
  paymentProcess: string;
  useLimitations: string;
  orderDate: string;
  nonRenewalNoticeDate: string;
  dpa: string;
  additionalWarranties: string;
  generalCapAmount: string;
  increasedCapAmount: string;
  increasedClaims: string;
  providerCoveredClaim: string;
  customerCoveredClaim: string;
  unlimitedClaims: string;
  governingLaw: string;
  chosenCourts: string;
}

export const defaultCsaFormValues: CsaFormValues = {
  provider: "",
  customer: "",
  effectiveDate: "",
  subscriptionPeriod: "",
  technicalSupport: "",
  paymentProcess: "",
  useLimitations: "",
  orderDate: "",
  nonRenewalNoticeDate: "",
  dpa: "",
  additionalWarranties: "",
  generalCapAmount: "",
  increasedCapAmount: "",
  increasedClaims: "",
  providerCoveredClaim: "",
  customerCoveredClaim: "",
  unlimitedClaims: "",
  governingLaw: "",
  chosenCourts: "",
};

const TOKEN_TO_FIELD: Record<string, keyof CsaFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  EFFECTIVE_DATE: "effectiveDate",
  SUBSCRIPTION_PERIOD: "subscriptionPeriod",
  TECHNICAL_SUPPORT: "technicalSupport",
  PAYMENT_PROCESS: "paymentProcess",
  USE_LIMITATIONS: "useLimitations",
  ORDER_DATE: "orderDate",
  NON_RENEWAL_NOTICE_DATE: "nonRenewalNoticeDate",
  DPA: "dpa",
  ADDITIONAL_WARRANTIES: "additionalWarranties",
  GENERAL_CAP_AMOUNT: "generalCapAmount",
  INCREASED_CAP_AMOUNT: "increasedCapAmount",
  INCREASED_CLAIMS: "increasedClaims",
  PROVIDER_COVERED_CLAIM: "providerCoveredClaim",
  CUSTOMER_COVERED_CLAIM: "customerCoveredClaim",
  UNLIMITED_CLAIMS: "unlimitedClaims",
  GOVERNING_LAW: "governingLaw",
  CHOSEN_COURTS: "chosenCourts",
};

export function mergeCsaFields(
  current: CsaFormValues,
  incoming: Partial<Record<keyof CsaFormValues, string | null | undefined>>,
): CsaFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildCsaMarkdown(values: CsaFormValues): string {
  const coverPage = genericCoverPage("Cloud Service Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Effective Date", value: values.effectiveDate },
    { label: "Subscription Period", value: values.subscriptionPeriod },
    { label: "Technical Support", value: values.technicalSupport },
    { label: "Payment Process", value: values.paymentProcess },
    { label: "Use Limitations", value: values.useLimitations },
    { label: "Order Date", value: values.orderDate },
    { label: "Non Renewal Notice Date", value: values.nonRenewalNoticeDate },
    { label: "DPA", value: values.dpa },
    { label: "Additional Warranties", value: values.additionalWarranties },
    { label: "General Cap Amount", value: values.generalCapAmount },
    { label: "Increased Cap Amount", value: values.increasedCapAmount },
    { label: "Increased Claims", value: values.increasedClaims },
    { label: "Provider Covered Claim", value: values.providerCoveredClaim },
    { label: "Customer Covered Claim", value: values.customerCoveredClaim },
    { label: "Unlimited Claims", value: values.unlimitedClaims },
    { label: "Governing Law", value: values.governingLaw },
    { label: "Chosen Courts", value: values.chosenCourts },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const CSA_DEFINITION = {
  id: "CSA",
  catalogName: "Cloud Service Agreement",
  defaultValues: defaultCsaFormValues,
  mergeFields: mergeCsaFields,
  buildMarkdown: buildCsaMarkdown,
};
