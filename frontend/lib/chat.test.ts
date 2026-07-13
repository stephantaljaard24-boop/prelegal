// @vitest-environment node
import { describe, expect, it, vi, afterEach } from "vitest";
import { sendChatMessage } from "./chat";
import * as authModule from "./auth";

describe("sendChatMessage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("posts the messages and documentType to the chat endpoint", async () => {
    const requestSpy = vi.spyOn(authModule, "request").mockResolvedValue({
      reply: "Got it",
      documentType: "CSA",
      fields: { provider: "Acme" },
    });

    await sendChatMessage([{ role: "user", content: "hi" }], "CSA");

    expect(requestSpy).toHaveBeenCalledWith("/api/chat/message", {
      method: "POST",
      body: JSON.stringify({ messages: [{ role: "user", content: "hi" }], documentType: "CSA" }),
    });
  });

  it("sends documentType null before a document type has been resolved", async () => {
    const requestSpy = vi
      .spyOn(authModule, "request")
      .mockResolvedValue({ reply: "Which document?", documentType: null, fields: null });

    await sendChatMessage([{ role: "user", content: "I need a contract" }], null);

    expect(requestSpy).toHaveBeenCalledWith(
      "/api/chat/message",
      expect.objectContaining({
        body: JSON.stringify({
          messages: [{ role: "user", content: "I need a contract" }],
          documentType: null,
        }),
      }),
    );
  });
});
