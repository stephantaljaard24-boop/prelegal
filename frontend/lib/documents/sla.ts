import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./sla-template";

export interface SlaFormValues {
  provider: string;
  customer: string;
  subscriptionPeriod: string;
  targetUptime: string;
  uptimeCredit: string;
  targetResponseTime: string;
  responseTimeCredit: string;
  supportChannel: string;
  scheduledDowntime: string;
}

export const defaultSlaFormValues: SlaFormValues = {
  provider: "",
  customer: "",
  subscriptionPeriod: "",
  targetUptime: "",
  uptimeCredit: "",
  targetResponseTime: "",
  responseTimeCredit: "",
  supportChannel: "",
  scheduledDowntime: "",
};

const TOKEN_TO_FIELD: Record<string, keyof SlaFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  SUBSCRIPTION_PERIOD: "subscriptionPeriod",
  TARGET_UPTIME: "targetUptime",
  UPTIME_CREDIT: "uptimeCredit",
  TARGET_RESPONSE_TIME: "targetResponseTime",
  RESPONSE_TIME_CREDIT: "responseTimeCredit",
  SUPPORT_CHANNEL: "supportChannel",
  SCHEDULED_DOWNTIME: "scheduledDowntime",
};

export function mergeSlaFields(
  current: SlaFormValues,
  incoming: Partial<Record<keyof SlaFormValues, string | null | undefined>>,
): SlaFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildSlaMarkdown(values: SlaFormValues): string {
  const coverPage = genericCoverPage("Service Level Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Subscription Period", value: values.subscriptionPeriod },
    { label: "Target Uptime", value: values.targetUptime },
    { label: "Uptime Credit", value: values.uptimeCredit },
    { label: "Target Response Time", value: values.targetResponseTime },
    { label: "Response Time Credit", value: values.responseTimeCredit },
    { label: "Support Channel", value: values.supportChannel },
    { label: "Scheduled Downtime", value: values.scheduledDowntime },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const SLA_DEFINITION = {
  id: "sla",
  catalogName: "Service Level Agreement",
  defaultValues: defaultSlaFormValues,
  mergeFields: mergeSlaFields,
  buildMarkdown: buildSlaMarkdown,
};
