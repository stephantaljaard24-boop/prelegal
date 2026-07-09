import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NdaForm } from "./nda-form";
import { defaultNdaFormValues, type NdaFormValues } from "@/lib/nda-types";

/** Wraps NdaForm with real state so controlled inputs behave as they do in the app. */
function StatefulNdaForm({ initial = defaultNdaFormValues }: { initial?: NdaFormValues }) {
  const [values, setValues] = useState(initial);
  return <NdaForm values={values} onChange={setValues} />;
}

describe("NdaForm", () => {
  it("renders both party sections", () => {
    render(<NdaForm values={defaultNdaFormValues} onChange={vi.fn()} />);
    expect(screen.getByText("Party 1")).toBeInTheDocument();
    expect(screen.getByText("Party 2")).toBeInTheDocument();
  });

  it("disables the MNDA term years input when perpetual is selected", () => {
    render(
      <NdaForm
        values={{ ...defaultNdaFormValues, mndaTermType: "perpetual" }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("MNDA term years")).toBeDisabled();
  });

  it("enables the MNDA term years input when expires is selected", () => {
    render(
      <NdaForm values={{ ...defaultNdaFormValues, mndaTermType: "expires" }} onChange={vi.fn()} />,
    );
    expect(screen.getByLabelText("MNDA term years")).toBeEnabled();
  });

  it("disables the confidentiality term years input when perpetual is selected", () => {
    render(
      <NdaForm
        values={{ ...defaultNdaFormValues, confidentialityTermType: "perpetual" }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Term of confidentiality years")).toBeDisabled();
  });

  it("switches MNDA term type via the radio buttons", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NdaForm values={defaultNdaFormValues} onChange={onChange} />);

    await user.click(screen.getByLabelText("Continues until terminated"));

    expect(onChange).toHaveBeenCalledWith({
      ...defaultNdaFormValues,
      mndaTermType: "perpetual",
    });
  });

  it("switches confidentiality term type back to years via the radio button", async () => {
    const user = userEvent.setup();
    render(<StatefulNdaForm initial={{ ...defaultNdaFormValues, confidentialityTermType: "perpetual" }} />);

    expect(screen.getByLabelText("Term of confidentiality years")).toBeDisabled();

    await user.click(screen.getByLabelText("Expires", { selector: "#confidentialityYears" }));

    expect(screen.getByLabelText("Term of confidentiality years")).toBeEnabled();
  });

  it("updates the purpose textarea independently of other fields", async () => {
    const user = userEvent.setup();
    render(<StatefulNdaForm />);

    await user.clear(screen.getByLabelText("Purpose"));
    await user.type(screen.getByLabelText("Purpose"), "X");

    expect(screen.getByLabelText("Purpose")).toHaveValue("X");
    expect(screen.getByLabelText("Effective Date")).toHaveValue(
      defaultNdaFormValues.effectiveDate,
    );
  });

  it("propagates party field edits without disturbing the other party", async () => {
    const user = userEvent.setup();
    render(<StatefulNdaForm />);

    const [party1Company, party2Company] = screen.getAllByLabelText("Company");
    await user.type(party1Company, "A");

    expect(party1Company).toHaveValue("A");
    expect(party2Company).toHaveValue("");
  });

  it("does not submit the native form and reload the page", () => {
    render(<NdaForm values={defaultNdaFormValues} onChange={vi.fn()} />);
    const form = document.querySelector("form")!;
    const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
    form.dispatchEvent(submitEvent);
    expect(submitEvent.defaultPrevented).toBe(true);
  });
});
