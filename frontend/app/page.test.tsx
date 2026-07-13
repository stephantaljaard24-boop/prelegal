import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";
import * as auth from "@/lib/auth";
import * as chat from "@/lib/chat";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("Home", () => {
  afterEach(() => {
    vi.restoreAllMocks();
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
});
