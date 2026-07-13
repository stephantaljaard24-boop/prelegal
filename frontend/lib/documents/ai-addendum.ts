import { mergeFlatFields } from "./merge-helpers";
import { genericCoverPage, substituteTokens } from "./generic-cover-page";
import { STANDARD_TERMS_TEMPLATE } from "./ai-addendum-template";

export interface AiAddendumFormValues {
  provider: string;
  customer: string;
  trainingData: string;
  trainingPurposes: string;
  trainingRestrictions: string;
  improvementRestrictions: string;
}

export const defaultAiAddendumFormValues: AiAddendumFormValues = {
  provider: "",
  customer: "",
  trainingData: "",
  trainingPurposes: "",
  trainingRestrictions: "",
  improvementRestrictions: "",
};

const TOKEN_TO_FIELD: Record<string, keyof AiAddendumFormValues> = {
  PROVIDER: "provider",
  CUSTOMER: "customer",
  TRAINING_DATA: "trainingData",
  TRAINING_PURPOSES: "trainingPurposes",
  TRAINING_RESTRICTIONS: "trainingRestrictions",
  IMPROVEMENT_RESTRICTIONS: "improvementRestrictions",
};

export function mergeAiAddendumFields(
  current: AiAddendumFormValues,
  incoming: Partial<Record<keyof AiAddendumFormValues, string | null | undefined>>,
): AiAddendumFormValues {
  return mergeFlatFields(current, incoming);
}

export function buildAiAddendumMarkdown(values: AiAddendumFormValues): string {
  const coverPage = genericCoverPage("AI Addendum", [
    { label: "Provider", value: values.provider },
    { label: "Customer", value: values.customer },
    { label: "Training Data", value: values.trainingData },
    { label: "Training Purposes", value: values.trainingPurposes },
    { label: "Training Restrictions", value: values.trainingRestrictions },
    { label: "Improvement Restrictions", value: values.improvementRestrictions },
  ]);
  const standardTerms = substituteTokens(STANDARD_TERMS_TEMPLATE, values, TOKEN_TO_FIELD);
  return `${coverPage}\n\n---\n\n${standardTerms}`;
}

export const AI_ADDENDUM_DEFINITION = {
  id: "AI-Addendum",
  catalogName: "AI Addendum",
  defaultValues: defaultAiAddendumFormValues,
  mergeFields: mergeAiAddendumFields,
  buildMarkdown: buildAiAddendumMarkdown,
};
