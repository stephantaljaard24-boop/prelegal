import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NdaChat } from "./nda-chat";
import * as chat from "@/lib/chat";
import { defaultNdaFormValues } from "@/lib/nda-types";

describe("NdaChat", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the initial greeting without calling the backend", () => {
    const onChange = vi.fn();
    render(<NdaChat values={defaultNdaFormValues} onChange={onChange} />);

    expect(screen.getByText(/I'll help you put together a Mutual NDA/)).toBeInTheDocument();
  });

  it("sends the user's message and merges the returned fields into form state", async () => {
    const sendChatMessage = vi.spyOn(chat, "sendChatMessage").mockResolvedValue({
      reply: "Thanks, noted!",
      fields: { governingLaw: "Delaware" },
    });
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<NdaChat values={defaultNdaFormValues} onChange={onChange} />);

    await user.type(screen.getByPlaceholderText("Type your answer…"), "Delaware");
    await user.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => expect(screen.getByText("Thanks, noted!")).toBeInTheDocument());
    expect(sendChatMessage).toHaveBeenCalledWith([
      { role: "assistant", content: expect.stringContaining("I'll help you put together a Mutual NDA") },
      { role: "user", content: "Delaware" },
    ]);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ governingLaw: "Delaware" }),
    );
  });

  it("shows an error message when the request fails", async () => {
    vi.spyOn(chat, "sendChatMessage").mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    render(<NdaChat values={defaultNdaFormValues} onChange={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("Type your answer…"), "hello");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText("boom")).toBeInTheDocument();
  });
});
