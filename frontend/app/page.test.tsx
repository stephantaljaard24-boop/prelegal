import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";
import * as auth from "@/lib/auth";
import * as chat from "@/lib/chat";
import * as documentsApi from "@/lib/documents-api";
import { defaultNdaFormValues } from "@/lib/documents/mutual-nda";

const replace = vi.fn();
let searchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/",
  useSearchParams: () => searchParams,
}));

describe("Home", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    searchParams = new URLSearchParams();
  });

  it("shows a generic heading and an empty preview before a document type is known", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    render(<Home />);

    expect(await screen.findByRole("region", { name: "Document chat" })).toBeInTheDocument();
    expect(screen.getByText("Draft an Agreement")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download PDF" })).toBeDisabled();
  });

  it("switches the header and preview to the resolved document once the chat identifies it", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(chat, "sendChatMessage").mockResolvedValue({
      reply: "Let's draft a Mutual NDA.",
      documentType: "Mutual-NDA",
      fields: { governingLaw: "Delaware" },
    });
    const user = userEvent.setup();
    render(<Home />);

    const input = await screen.findByPlaceholderText("Type your answer…");
    await user.type(input, "I need an NDA");
    await user.click(screen.getByRole("button", { name: "Send" }));

    const banner = screen.getByRole("banner");
    await waitFor(() =>
      expect(within(banner).getByText("Mutual Non-Disclosure Agreement")).toBeInTheDocument(),
    );
    const preview = screen.getByRole("region", { name: "Document preview" });
    expect(within(preview).getByText(/Governing Law: Delaware/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download PDF" })).toBeEnabled();
  });

  it("invokes window.print when Download PDF is clicked once a document is resolved", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(chat, "sendChatMessage").mockResolvedValue({
      reply: "Let's draft a Mutual NDA.",
      documentType: "Mutual-NDA",
      fields: {},
    });
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<Home />);

    const input = await screen.findByPlaceholderText("Type your answer…");
    await user.type(input, "I need an NDA");
    await user.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Download PDF" })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: "Download PDF" }));

    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it("redirects to /login when the user is not signed in", async () => {
    vi.spyOn(auth, "me").mockRejectedValue(new Error("Not signed in"));
    render(<Home />);

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });

  it("loads and pre-seeds an existing document when a documentId query param is present", async () => {
    searchParams = new URLSearchParams({ documentId: "42" });
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(documentsApi, "getDocument").mockResolvedValue({
      id: 42,
      documentType: "Mutual-NDA",
      status: "draft",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
      fields: { ...defaultNdaFormValues, governingLaw: "Delaware" },
    });
    render(<Home />);

    expect(screen.getByText("Loading…")).toBeInTheDocument();

    await waitFor(() => expect(documentsApi.getDocument).toHaveBeenCalledWith(42));
    const banner = await screen.findByRole("banner");
    await waitFor(() =>
      expect(within(banner).getByText("Mutual Non-Disclosure Agreement")).toBeInTheDocument(),
    );
    const preview = screen.getByRole("region", { name: "Document preview" });
    expect(within(preview).getByText(/Governing Law: Delaware/)).toBeInTheDocument();
  });

  it("shows an error and a link back to My documents when loading an existing document fails", async () => {
    searchParams = new URLSearchParams({ documentId: "42" });
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(documentsApi, "getDocument").mockRejectedValue(new Error("Document not found"));
    render(<Home />);

    expect(await screen.findByText("Document not found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to My documents" })).toHaveAttribute(
      "href",
      "/documents",
    );
  });
});
