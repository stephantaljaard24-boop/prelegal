import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./pilot-agreement-template";

export interface PilotAgreementFormValues {
  provider: string;
  customer: string;
  effectiveDate: string;
  pilotPeriod: string;
  generalCapAmount: string;
  governingLaw: string;
  chosenCourts: string;
  noticeAddress: string;
}

export const defaultPilotAgreementFormValues: PilotAgreementFormValues = {
  provider: "",
  customer: "",
  effectiveDate: "",
  pilotPeriod: "",
  generalCapAmount: "",
  governingLaw: "",
  chosenCourts: "",
  noticeAddress: "",
};

const TOKEN_TO_FIELD: Record<string, keyof PilotAgreementFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  EFFECTIVE_DATE: "effectiveDate",
  PILOT_PERIOD: "pilotPeriod",
  GENERAL_CAP_AMOUNT: "generalCapAmount",
  GOVERNING_LAW: "governingLaw",
  CHOSEN_COURTS: "chosenCourts",
  NOTICE_ADDRESS: "noticeAddress",
};

export function mergePilotAgreementFields(
  current: PilotAgreementFormValues,
  incoming: Partial<Record<keyof PilotAgreementFormValues, string | null | undefined>>,
): PilotAgreementFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildPilotAgreementMarkdown(values: PilotAgreementFormValues): string {
  const coverPage = genericCoverPage("Pilot Agreement", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Effective Date", value: values.effectiveDate },
    { label: "Pilot Period", value: values.pilotPeriod },
    { label: "General Cap Amount", value: values.generalCapAmount },
    { label: "Governing Law", value: values.governingLaw },
    { label: "Chosen Courts", value: values.chosenCourts },
    { label: "Notice Address", value: values.noticeAddress },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const PILOT_AGREEMENT_DEFINITION = {
  id: "Pilot-Agreement",
  catalogName: "Pilot Agreement",
  defaultValues: defaultPilotAgreementFormValues,
  mergeFields: mergePilotAgreementFields,
  buildMarkdown: buildPilotAgreementMarkdown,
};
