import { describe, expect, it } from "vitest";
import { mergeNdaFields } from "./chat";
import { defaultNdaFormValues } from "./nda-types";

describe("mergeNdaFields", () => {
  it("overwrites a field when the AI provides a new value", () => {
    const merged = mergeNdaFields(defaultNdaFormValues, { governingLaw: "Delaware" });
    expect(merged.governingLaw).toBe("Delaware");
  });

  it("keeps the existing value when the AI returns null", () => {
    const current = { ...defaultNdaFormValues, governingLaw: "Delaware" };
    const merged = mergeNdaFields(current, { governingLaw: null });
    expect(merged.governingLaw).toBe("Delaware");
  });

  it("keeps the existing value when the AI returns an empty string", () => {
    const current = { ...defaultNdaFormValues, governingLaw: "Delaware" };
    const merged = mergeNdaFields(current, { governingLaw: "" });
    expect(merged.governingLaw).toBe("Delaware");
  });

  it("merges individual party fields without clobbering unmentioned ones", () => {
    const current = {
      ...defaultNdaFormValues,
      party1: { ...defaultNdaFormValues.party1, company: "Acme Inc." },
    };
    const merged = mergeNdaFields(current, { party1: { title: "CEO" } });
    expect(merged.party1.company).toBe("Acme Inc.");
    expect(merged.party1.title).toBe("CEO");
  });
});
