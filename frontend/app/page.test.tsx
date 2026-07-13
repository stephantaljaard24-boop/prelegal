import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";
import { defaultNdaFormValues } from "@/lib/nda-types";
import * as auth from "@/lib/auth";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("Home", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the form and a live preview reflecting the default values", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    render(<Home />);

    expect(await screen.findByRole("region", { name: "NDA form" })).toBeInTheDocument();
    const preview = screen.getByRole("region", { name: "NDA preview" });
    expect(
      within(preview).getAllByText(new RegExp(defaultNdaFormValues.purpose)),
    ).not.toHaveLength(0);
  });

  it("updates the preview live as the form is edited", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    const user = userEvent.setup();
    render(<Home />);

    const governingLaw = await screen.findByLabelText("Governing Law (state)");
    // A single keystroke is enough to prove the preview is wired to form state;
    // each keystroke re-renders and re-parses the full markdown preview.
    await user.type(governingLaw, "X");

    const preview = screen.getByRole("region", { name: "NDA preview" });
    expect(within(preview).getByText(/Governing Law: X/)).toBeInTheDocument();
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
