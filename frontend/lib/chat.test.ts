// @vitest-environment node
import { describe, expect, it, vi, afterEach } from "vitest";
import { sendChatMessage } from "./chat";
import * as authModule from "./auth";

describe("sendChatMessage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("posts the messages, documentType, and documentId to the chat endpoint", async () => {
    const requestSpy = vi.spyOn(authModule, "request").mockResolvedValue({
      reply: "Got it",
      documentType: "CSA",
      fields: { provider: "Acme" },
      documentId: 7,
    });

    await sendChatMessage([{ role: "user", content: "hi" }], "CSA", 7);

    expect(requestSpy).toHaveBeenCalledWith("/api/chat/message", {
      method: "POST",
      body: JSON.stringify({
        messages: [{ role: "user", content: "hi" }],
        documentType: "CSA",
        documentId: 7,
      }),
    });
  });

  it("sends documentType and documentId null before a document type has been resolved", async () => {
    const requestSpy = vi
      .spyOn(authModule, "request")
      .mockResolvedValue({ reply: "Which document?", documentType: null, fields: null, documentId: null });

    await sendChatMessage([{ role: "user", content: "I need a contract" }], null, null);

    expect(requestSpy).toHaveBeenCalledWith(
      "/api/chat/message",
      expect.objectContaining({
        body: JSON.stringify({
          messages: [{ role: "user", content: "I need a contract" }],
          documentType: null,
          documentId: null,
        }),
      }),
    );
  });
});
