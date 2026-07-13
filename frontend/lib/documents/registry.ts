import { AI_ADDENDUM_DEFINITION } from "./ai-addendum";
import { BAA_DEFINITION } from "./baa";
import { CSA_DEFINITION } from "./csa";
import { DESIGN_PARTNER_AGREEMENT_DEFINITION } from "./design-partner-agreement";
import { DPA_DEFINITION } from "./dpa";
import { MUTUAL_NDA_DEFINITION } from "./mutual-nda";
import { PARTNERSHIP_AGREEMENT_DEFINITION } from "./partnership-agreement";
import { PILOT_AGREEMENT_DEFINITION } from "./pilot-agreement";
import { PSA_DEFINITION } from "./psa";
import { SLA_DEFINITION } from "./sla";
import { SOFTWARE_LICENSE_AGREEMENT_DEFINITION } from "./software-license-agreement";

/** Type-erased view of a document module's registry entry: each module keeps its
 * own strongly-typed form values internally, but the chat/page containers only
 * ever need to look these functions up by documentType and call through them. */
export interface DocumentUiDefinition {
  id: string;
  catalogName: string;
  defaultValues: unknown;
  mergeFields: (current: unknown, incoming: unknown) => unknown;
  buildMarkdown: (values: unknown) => string;
}

const ALL_DEFINITIONS = [
  MUTUAL_NDA_DEFINITION,
  CSA_DEFINITION,
  DESIGN_PARTNER_AGREEMENT_DEFINITION,
  SLA_DEFINITION,
  PSA_DEFINITION,
  DPA_DEFINITION,
  SOFTWARE_LICENSE_AGREEMENT_DEFINITION,
  PARTNERSHIP_AGREEMENT_DEFINITION,
  PILOT_AGREEMENT_DEFINITION,
  BAA_DEFINITION,
  AI_ADDENDUM_DEFINITION,
] as unknown as DocumentUiDefinition[];

export const DOCUMENT_REGISTRY: Record<string, DocumentUiDefinition> = Object.fromEntries(
  ALL_DEFINITIONS.map((definition) => [definition.id, definition]),
);

export function getDocumentDefinition(documentType: string): DocumentUiDefinition | undefined {
  return DOCUMENT_REGISTRY[documentType];
}
