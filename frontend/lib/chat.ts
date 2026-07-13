import { request } from "./auth";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  reply: string;
  documentType: string | null;
  fields: Record<string, unknown> | null;
  documentId?: number | null;
}

export function sendChatMessage(
  messages: ChatMessage[],
  documentType: string | null,
  documentId: number | null,
): Promise<ChatResponse> {
  return request<ChatResponse>("/api/chat/message", {
    method: "POST",
    body: JSON.stringify({ messages, documentType, documentId }),
  });
}
