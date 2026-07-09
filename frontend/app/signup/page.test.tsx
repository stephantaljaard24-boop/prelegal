import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignupPage from "./page";
import * as auth from "@/lib/auth";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("SignupPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    replace.mockClear();
  });

  it("signs up and redirects home on success", async () => {
    const signupSpy = vi
      .spyOn(auth, "signup")
      .mockResolvedValue({ id: 1, email: "new@example.com" });
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.type(screen.getByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "hunter222");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(signupSpy).toHaveBeenCalledWith("new@example.com", "hunter222");
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
  });

  it("shows an error message when the email is already registered", async () => {
    vi.spyOn(auth, "signup").mockRejectedValue(new Error("Email already registered"));
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.type(screen.getByLabelText("Email"), "dupe@example.com");
    await user.type(screen.getByLabelText("Password"), "hunter222");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(await screen.findByText("Email already registered")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
