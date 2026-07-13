import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./software-license-agreement-template";

export interface SoftwareLicenseAgreementFormValues {
  provider: string;
  customer: string;
  effectiveDate: string;
  subscriptionPeriod: string;
  permittedUses: string;
  licenseLimits: string;
  orderDate: string;
  nonRenewalNoticeDate: string;
  paymentProcess: string;
  warrantyPeriod: string;
  deletionProcedure: string;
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

export const defaultSoftwareLicenseAgreementFormValues: SoftwareLicenseAgreementFormValues = {
  provider: "",
  customer: "",
  effectiveDate: "",
  subscriptionPeriod: "",
  permittedUses: "",
  licenseLimits: "",
  orderDate: "",
  nonRenewalNoticeDate: "",
  paymentProcess: "",
  warrantyPeriod: "",
  deletionProcedure: "",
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

const TOKEN_TO_FIELD: Record<string, keyof SoftwareLicenseAgreementFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  EFFECTIVE_DATE: "effectiveDate",
  SUBSCRIPTION_PERIOD: "subscriptionPeriod",
  PERMITTED_USES: "permittedUses",
  LICENSE_LIMITS: "licenseLimits",
  ORDER_DATE: "orderDate",
  NON_RENEWAL_NOTICE_DATE: "nonRenewalNoticeDate",
  PAYMENT_PROCESS: "paymentProcess",
  WARRANTY_PERIOD: "warrantyPeriod",
  DELETION_PROCEDURE: "deletionProcedure",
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

export function mergeSoftwareLicenseAgreementFields(
  current: SoftwareLicenseAgreementFormValues,
  incoming: Partial<Record<keyof SoftwareLicenseAgreementFormValues, string | null | undefined>>,
): SoftwareLicenseAgreementFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildSoftwareLicenseAgreementMarkdown(values: SoftwareLicenseAgreementFormValues): string {
  const coverPage = genericCoverPage("Software License Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Effective Date", value: values.effectiveDate },
    { label: "Subscription Period", value: values.subscriptionPeriod },
    { label: "Permitted Uses", value: values.permittedUses },
    { label: "License Limits", value: values.licenseLimits },
    { label: "Order Date", value: values.orderDate },
    { label: "Non Renewal Notice Date", value: values.nonRenewalNoticeDate },
    { label: "Payment Process", value: values.paymentProcess },
    { label: "Warranty Period", value: values.warrantyPeriod },
    { label: "Deletion Procedure", value: values.deletionProcedure },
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

export const SOFTWARE_LICENSE_AGREEMENT_DEFINITION = {
  id: "Software-License-Agreement",
  catalogName: "Software License Agreement",
  defaultValues: defaultSoftwareLicenseAgreementFormValues,
  mergeFields: mergeSoftwareLicenseAgreementFields,
  buildMarkdown: buildSoftwareLicenseAgreementMarkdown,
};
