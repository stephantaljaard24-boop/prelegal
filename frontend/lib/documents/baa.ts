import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./baa-template";

export interface BaaFormValues {
  provider: string;
  company: string;
  agreement: string;
  baaEffectiveDate: string;
  breachNotificationPeriod: string;
  limitations: string;
}

export const defaultBaaFormValues: BaaFormValues = {
  provider: "",
  company: "",
  agreement: "",
  baaEffectiveDate: "",
  breachNotificationPeriod: "",
  limitations: "",
};

const TOKEN_TO_FIELD: Record<string, keyof BaaFormValues> = {
  PROVIDER: "provider",
  COMPANY: "company",
  AGREEMENT: "agreement",
  BAA_EFFECTIVE_DATE: "baaEffectiveDate",
  BREACH_NOTIFICATION_PERIOD: "breachNotificationPeriod",
  LIMITATIONS: "limitations",
};

export function mergeBaaFields(
  current: BaaFormValues,
  incoming: Partial<Record<keyof BaaFormValues, string | null | undefined>>,
): BaaFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildBaaMarkdown(values: BaaFormValues): string {
  const coverPage = genericCoverPage("Business Associate Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Company", value: values.company },
    { label: "Agreement", value: values.agreement },
    { label: "Baa Effective Date", value: values.baaEffectiveDate },
    { label: "Breach Notification Period", value: values.breachNotificationPeriod },
    { label: "Limitations", value: values.limitations },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const BAA_DEFINITION = {
  id: "BAA",
  catalogName: "Business Associate Agreement",
  defaultValues: defaultBaaFormValues,
  mergeFields: mergeBaaFields,
  buildMarkdown: buildBaaMarkdown,
};
