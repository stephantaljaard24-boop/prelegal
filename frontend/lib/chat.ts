import { request } from "./auth";
import type { NdaFormValues, PartyDetails } from "./nda-types";

function mergeValue<T>(current: T, incoming: T | null | undefined): T {
  if (incoming === null || incoming === undefined) return current;
  if (typeof incoming === "string" && incoming.trim().length === 0) return current;
  return incoming;
}

function mergeParty(current: PartyDetails, incoming: PartyFieldsExtraction | null | undefined): PartyDetails {
  if (!incoming) return current;
  return {
    company: mergeValue(current.company, incoming.company),
    printName: mergeValue(current.printName, incoming.printName),
    title: mergeValue(current.title, incoming.title),
    noticeAddress: mergeValue(current.noticeAddress, incoming.noticeAddress),
    signatureName: mergeValue(current.signatureName, incoming.signatureName),
    date: mergeValue(current.date, incoming.date),
  };
}

/** Applies AI-extracted field values onto the current form state, never clobbering an
 * already-known value with something the AI hasn't confirmed yet (null/empty). */
export function mergeNdaFields(current: NdaFormValues, fields: NdaFieldsExtraction): NdaFormValues {
  return {
    purpose: mergeValue(current.purpose, fields.purpose),
    effectiveDate: mergeValue(current.effectiveDate, fields.effectiveDate),
    mndaTermType: mergeValue(current.mndaTermType, fields.mndaTermType),
    mndaTermYears: mergeValue(current.mndaTermYears, fields.mndaTermYears),
    confidentialityTermType: mergeValue(current.confidentialityTermType, fields.confidentialityTermType),
    confidentialityTermYears: mergeValue(current.confidentialityTermYears, fields.confidentialityTermYears),
    governingLaw: mergeValue(current.governingLaw, fields.governingLaw),
    jurisdiction: mergeValue(current.jurisdiction, fields.jurisdiction),
    modifications: mergeValue(current.modifications, fields.modifications),
    party1: mergeParty(current.party1, fields.party1),
    party2: mergeParty(current.party2, fields.party2),
  };
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type PartyFieldsExtraction = Partial<PartyDetails>;

export type NdaFieldsExtraction = {
  [K in keyof NdaFormValues]?: NdaFormValues[K] extends PartyDetails
    ? PartyFieldsExtraction | null
    : NdaFormValues[K] | null;
};

export interface ChatResponse {
  reply: string;
  fields: NdaFieldsExtraction;
}

export function sendChatMessage(messages: ChatMessage[]): Promise<ChatResponse> {
  return request<ChatResponse>("/api/chat/message", {
    method: "POST",
    body: JSON.stringify({ messages }),
  });
}
