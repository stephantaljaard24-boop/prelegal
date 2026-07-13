import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppHeader } from "./app-header";
import * as auth from "@/lib/auth";

const replace = vi.fn();
let pathname = "/";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => pathname,
}));

const user = { id: 1, email: "a@example.com" };

describe("AppHeader", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    replace.mockClear();
    pathname = "/";
  });

  it("shows the user's email and nav links", () => {
    render(<AppHeader user={user} />);

    expect(screen.getByText("a@example.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New document" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "My documents" })).toHaveAttribute(
      "href",
      "/documents",
    );
  });

  it("signs out and redirects to /login when Sign out is clicked", async () => {
    const signoutSpy = vi.spyOn(auth, "signout").mockResolvedValue(undefined);
    const testUser = userEvent.setup();
    render(<AppHeader user={user} />);

    await testUser.click(screen.getByRole("button", { name: "Sign out" }));

    expect(signoutSpy).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("hides the Download PDF button when onDownload is not provided", () => {
    render(<AppHeader user={user} />);

    expect(screen.queryByRole("button", { name: "Download PDF" })).not.toBeInTheDocument();
  });

  it("invokes onDownload and respects downloadDisabled when provided", async () => {
    const onDownload = vi.fn();
    const testUser = userEvent.setup();
    render(<AppHeader user={user} onDownload={onDownload} downloadDisabled={false} />);

    const button = screen.getByRole("button", { name: "Download PDF" });
    expect(button).toBeEnabled();
    await testUser.click(button);
    expect(onDownload).toHaveBeenCalled();
  });

  it("highlights New document as active on /", () => {
    pathname = "/";
    render(<AppHeader user={user} />);

    expect(screen.getByRole("link", { name: "New document" }).className).toContain("text-[#209dd7]");
    expect(screen.getByRole("link", { name: "My documents" }).className).not.toContain(
      "text-[#209dd7]",
    );
  });

  it("highlights My documents as active on /documents", () => {
    pathname = "/documents";
    render(<AppHeader user={user} />);

    expect(screen.getByRole("link", { name: "My documents" }).className).toContain("text-[#209dd7]");
    expect(screen.getByRole("link", { name: "New document" }).className).not.toContain(
      "text-[#209dd7]",
    );
  });

  it("shows Mark as finished only when onMarkFinished is provided", async () => {
    const onMarkFinished = vi.fn();
    const testUser = userEvent.setup();
    const { rerender } = render(<AppHeader user={user} />);
    expect(screen.queryByRole("button", { name: "Mark as finished" })).not.toBeInTheDocument();

    rerender(<AppHeader user={user} onMarkFinished={onMarkFinished} />);
    await testUser.click(screen.getByRole("button", { name: "Mark as finished" }));
    expect(onMarkFinished).toHaveBeenCalled();
  });
});
