import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PartyFields } from "./party-fields";
import { defaultNdaFormValues, type PartyDetails } from "@/lib/nda-types";

const emptyParty: PartyDetails = defaultNdaFormValues.party1;

describe("PartyFields", () => {
  it("renders every party field with the group label", () => {
    render(<PartyFields label="Party 1" values={emptyParty} onChange={vi.fn()} />);
    expect(screen.getByText("Party 1")).toBeInTheDocument();
    for (const label of ["Company", "Print Name", "Title", "Notice Address", "Signature (typed name)", "Date"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });

  it("calls onChange with only the edited field updated", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PartyFields label="Party 1" values={emptyParty} onChange={onChange} />);

    await user.type(screen.getByLabelText("Company"), "A");

    expect(onChange).toHaveBeenCalledWith({ ...emptyParty, company: "A" });
  });

  it("does not mutate other party fields when one changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const values: PartyDetails = { ...emptyParty, printName: "Jane Doe" };
    render(<PartyFields label="Party 2" values={values} onChange={onChange} />);

    await user.type(screen.getByLabelText("Title"), "X");

    expect(onChange).toHaveBeenCalledWith({ ...values, title: "X" });
  });

  it("scopes field ids to the party label so two instances don't collide", () => {
    const { unmount } = render(
      <PartyFields label="Party 1" values={emptyParty} onChange={vi.fn()} />,
    );
    const party1Input = screen.getByLabelText("Company");
    expect(party1Input).toHaveAttribute("id", "Party 1-company");
    unmount();

    render(<PartyFields label="Party 2" values={emptyParty} onChange={vi.fn()} />);
    const party2Input = screen.getByLabelText("Company");
    expect(party2Input).toHaveAttribute("id", "Party 2-company");
  });
});
