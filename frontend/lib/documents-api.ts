import { request } from "./auth";

export interface DocumentSummary {
  id: number;
  documentType: string;
  status: "draft" | "finished";
  createdAt: string;
  updatedAt: string;
}

export interface DocumentDetail extends DocumentSummary {
  fields: Record<string, unknown>;
}

export function listDocuments(): Promise<DocumentSummary[]> {
  return request<DocumentSummary[]>("/api/documents");
}

export function getDocument(id: number): Promise<DocumentDetail> {
  return request<DocumentDetail>(`/api/documents/${id}`);
}

export function updateDocument(
  id: number,
  patch: { fields?: Record<string, unknown>; status?: "draft" | "finished" },
): Promise<DocumentDetail> {
  return request<DocumentDetail>(`/api/documents/${id}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}
