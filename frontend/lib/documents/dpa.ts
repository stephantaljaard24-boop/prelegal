import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./dpa-template";

export interface DpaFormValues {
  provider: string;
  customer: string;
  agreement: string;
  categoriesOfPersonalData: string;
  categoriesOfDataSubjects: string;
  specialCategoryData: string;
  specialCategoryDataRestrictionsOrSafeguards: string;
  natureAndPurposeOfProcessing: string;
  durationOfProcessing: string;
  frequencyOfTransfer: string;
  approvedSubprocessors: string;
  governingMemberState: string;
  securityPolicy: string;
  providerSecurityContact: string;
}

export const defaultDpaFormValues: DpaFormValues = {
  provider: "",
  customer: "",
  agreement: "",
  categoriesOfPersonalData: "",
  categoriesOfDataSubjects: "",
  specialCategoryData: "",
  specialCategoryDataRestrictionsOrSafeguards: "",
  natureAndPurposeOfProcessing: "",
  durationOfProcessing: "",
  frequencyOfTransfer: "",
  approvedSubprocessors: "",
  governingMemberState: "",
  securityPolicy: "",
  providerSecurityContact: "",
};

const TOKEN_TO_FIELD: Record<string, keyof DpaFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  AGREEMENT: "agreement",
  CATEGORIES_OF_PERSONAL_DATA: "categoriesOfPersonalData",
  CATEGORIES_OF_DATA_SUBJECTS: "categoriesOfDataSubjects",
  SPECIAL_CATEGORY_DATA: "specialCategoryData",
  SPECIAL_CATEGORY_DATA_RESTRICTIONS_OR_SAFEGUARDS: "specialCategoryDataRestrictionsOrSafeguards",
  NATURE_AND_PURPOSE_OF_PROCESSING: "natureAndPurposeOfProcessing",
  DURATION_OF_PROCESSING: "durationOfProcessing",
  FREQUENCY_OF_TRANSFER: "frequencyOfTransfer",
  APPROVED_SUBPROCESSORS: "approvedSubprocessors",
  GOVERNING_MEMBER_STATE: "governingMemberState",
  SECURITY_POLICY: "securityPolicy",
  PROVIDER_SECURITY_CONTACT: "providerSecurityContact",
};

export function mergeDpaFields(
  current: DpaFormValues,
  incoming: Partial<Record<keyof DpaFormValues, string | null | undefined>>,
): DpaFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildDpaMarkdown(values: DpaFormValues): string {
  const coverPage = genericCoverPage("Data Processing Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Agreement", value: values.agreement },
    { label: "Categories Of Personal Data", value: values.categoriesOfPersonalData },
    { label: "Categories Of Data Subjects", value: values.categoriesOfDataSubjects },
    { label: "Special Category Data", value: values.specialCategoryData },
    { label: "Special Category Data Restrictions Or Safeguards", value: values.specialCategoryDataRestrictionsOrSafeguards },
    { label: "Nature And Purpose Of Processing", value: values.natureAndPurposeOfProcessing },
    { label: "Duration Of Processing", value: values.durationOfProcessing },
    { label: "Frequency Of Transfer", value: values.frequencyOfTransfer },
    { label: "Approved Subprocessors", value: values.approvedSubprocessors },
    { label: "Governing Member State", value: values.governingMemberState },
    { label: "Security Policy", value: values.securityPolicy },
    { label: "Provider Security Contact", value: values.providerSecurityContact },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const DPA_DEFINITION = {
  id: "DPA",
  catalogName: "Data Processing Agreement",
  defaultValues: defaultDpaFormValues,
  mergeFields: mergeDpaFields,
  buildMarkdown: buildDpaMarkdown,
};
