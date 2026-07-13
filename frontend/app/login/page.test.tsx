import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "./page";
import * as auth from "@/lib/auth";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("LoginPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    replace.mockClear();
  });

  it("signs in and redirects home on success", async () => {
    const signinSpy = vi
      .spyOn(auth, "signin")
      .mockResolvedValue({ id: 1, email: "a@example.com" });
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText("Email"), "a@example.com");
    await user.type(screen.getByLabelText("Password"), "hunter22");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(signinSpy).toHaveBeenCalledWith("a@example.com", "hunter22");
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
  });

  it("shows an error message when sign in fails", async () => {
    vi.spyOn(auth, "signin").mockRejectedValue(new Error("Invalid email or password"));
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText("Email"), "a@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
