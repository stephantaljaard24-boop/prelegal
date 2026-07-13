import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DocumentChat } from "./document-chat";
import * as chat from "@/lib/chat";
import { defaultNdaFormValues } from "@/lib/documents/mutual-nda";

describe("DocumentChat", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a generic greeting before any document type is known", () => {
    render(
      <DocumentChat
        documentType={null}
        values={null}
        onValuesChange={vi.fn()}
        onDocumentResolved={vi.fn()}
      />,
    );

    expect(screen.getByText(/What kind of agreement do you need/)).toBeInTheDocument();
  });

  it("resolves the document type and seeds values from the registry defaults when the backend first identifies it", async () => {
    vi.spyOn(chat, "sendChatMessage").mockResolvedValue({
      reply: "Great, let's draft a Mutual NDA.",
      documentType: "Mutual-NDA",
      fields: { governingLaw: "Delaware" },
    });
    const onDocumentResolved = vi.fn();
    const user = userEvent.setup();
    render(
      <DocumentChat
        documentType={null}
        values={null}
        onValuesChange={vi.fn()}
        onDocumentResolved={onDocumentResolved}
      />,
    );

    await user.type(screen.getByPlaceholderText("Type your answer…"), "I need an NDA");
    await user.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => expect(onDocumentResolved).toHaveBeenCalled());
    const [documentType, values] = onDocumentResolved.mock.calls[0];
    expect(documentType).toBe("Mutual-NDA");
    expect(values).toEqual({ ...defaultNdaFormValues, governingLaw: "Delaware" });
  });

  it("merges returned fields into the current values once a document type is already known", async () => {
    vi.spyOn(chat, "sendChatMessage").mockResolvedValue({
      reply: "Noted.",
      documentType: "Mutual-NDA",
      fields: { jurisdiction: "New Castle, DE" },
    });
    const onValuesChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DocumentChat
        documentType="Mutual-NDA"
        values={defaultNdaFormValues}
        onValuesChange={onValuesChange}
        onDocumentResolved={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("Type your answer…"), "New Castle, DE");
    await user.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() =>
      expect(onValuesChange).toHaveBeenCalledWith(
        expect.objectContaining({ jurisdiction: "New Castle, DE" }),
      ),
    );
  });

  it("shows an error message when the request fails", async () => {
    vi.spyOn(chat, "sendChatMessage").mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    render(
      <DocumentChat
        documentType={null}
        values={null}
        onValuesChange={vi.fn()}
        onDocumentResolved={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("Type your answer…"), "hello");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText("boom")).toBeInTheDocument();
  });
});
