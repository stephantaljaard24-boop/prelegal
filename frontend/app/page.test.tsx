import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";
import { defaultNdaFormValues } from "@/lib/nda-types";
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

  it("renders the chat and a live preview reflecting the default values", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    render(<Home />);

    expect(await screen.findByRole("region", { name: "NDA chat" })).toBeInTheDocument();
    const preview = screen.getByRole("region", { name: "NDA preview" });
    expect(
      within(preview).getAllByText(new RegExp(defaultNdaFormValues.purpose)),
    ).not.toHaveLength(0);
  });

  it("updates the preview once the chat returns extracted fields", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(chat, "sendChatMessage").mockResolvedValue({
      reply: "Got it, thanks!",
      fields: { governingLaw: "X" },
    });
    const user = userEvent.setup();
    render(<Home />);

    const input = await screen.findByPlaceholderText("Type your answer…");
    await user.type(input, "Delaware law please");
    await user.click(screen.getByRole("button", { name: "Send" }));

    const preview = screen.getByRole("region", { name: "NDA preview" });
    await waitFor(() => expect(within(preview).getByText(/Governing Law: X/)).toBeInTheDocument());
  });

  it("invokes window.print when Download PDF is clicked", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<Home />);

    await user.click(await screen.findByRole("button", { name: "Download PDF" }));

    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it("redirects to /login when the user is not signed in", async () => {
    vi.spyOn(auth, "me").mockRejectedValue(new Error("Not signed in"));
    render(<Home />);

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });
});
