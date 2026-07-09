import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { NdaPreview } from "./nda-preview";

describe("NdaPreview", () => {
  it("renders markdown headings as heading elements", () => {
    render(<NdaPreview markdown={"# Mutual Non-Disclosure Agreement"} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Mutual Non-Disclosure Agreement" }),
    ).toBeInTheDocument();
  });

  it("renders GFM tables via remark-gfm", () => {
    const markdown = ["| A | B |", "| --- | --- |", "| 1 | 2 |"].join("\n");
    render(<NdaPreview markdown={markdown} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "1" })).toBeInTheDocument();
  });

  it("renders raw HTML tags as literal escaped text rather than real elements", () => {
    render(<NdaPreview markdown={'<img src=x onerror="window.__pwned = true" />'} />);
    // react-markdown does not use rehype-raw here, so raw HTML must never become
    // a real DOM element — it should show up as visible text instead.
    expect(document.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText(/<img/)).toBeInTheDocument();
  });
});
