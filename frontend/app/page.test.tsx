import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";
import { defaultNdaFormValues } from "@/lib/nda-types";

describe("Home", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the form and a live preview reflecting the default values", () => {
    render(<Home />);
    expect(screen.getByRole("region", { name: "NDA form" })).toBeInTheDocument();
    const preview = screen.getByRole("region", { name: "NDA preview" });
    expect(
      within(preview).getAllByText(new RegExp(defaultNdaFormValues.purpose)),
    ).not.toHaveLength(0);
  });

  it("updates the preview live as the form is edited", async () => {
    const user = userEvent.setup();
    render(<Home />);

    const governingLaw = screen.getByLabelText("Governing Law (state)");
    // A single keystroke is enough to prove the preview is wired to form state;
    // each keystroke re-renders and re-parses the full markdown preview.
    await user.type(governingLaw, "X");

    const preview = screen.getByRole("region", { name: "NDA preview" });
    expect(within(preview).getByText(/Governing Law: X/)).toBeInTheDocument();
  });

  it("invokes window.print when Download PDF is clicked", async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Download PDF" }));

    expect(printSpy).toHaveBeenCalledTimes(1);
  });
});
