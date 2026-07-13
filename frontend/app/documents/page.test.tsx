import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DocumentsPage from "./page";
import * as auth from "@/lib/auth";
import * as documentsApi from "@/lib/documents-api";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/documents",
}));

describe("DocumentsPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    replace.mockClear();
  });

  it("shows a loading state before documents resolve", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(documentsApi, "listDocuments").mockReturnValue(new Promise(() => {}));

    render(<DocumentsPage />);

    expect(screen.getByText("Loading…")).toBeInTheDocument();
  });

  it("renders document cards with type, status badge, and dates, linking to the resume URL", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(documentsApi, "listDocuments").mockResolvedValue([
      {
        id: 7,
        documentType: "Mutual-NDA",
        status: "draft",
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-01-02T00:00:00Z",
      },
    ]);

    render(<DocumentsPage />);

    expect(await screen.findByText("Mutual Non-Disclosure Agreement")).toBeInTheDocument();
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mutual Non-Disclosure Agreement/ })).toHaveAttribute(
      "href",
      "/?documentId=7",
    );
  });

  it("shows an empty state with a link to start a new document", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(documentsApi, "listDocuments").mockResolvedValue([]);

    render(<DocumentsPage />);

    expect(await screen.findByText("You haven't started any documents yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start a new document" })).toHaveAttribute("href", "/");
  });

  it("shows an error state when loading documents fails", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    vi.spyOn(documentsApi, "listDocuments").mockRejectedValue(new Error("Failed to load documents"));

    render(<DocumentsPage />);

    await waitFor(() => expect(screen.getByText("Failed to load documents")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("re-fetches and renders documents when Try again is clicked after a failure", async () => {
    vi.spyOn(auth, "me").mockResolvedValue({ id: 1, email: "a@example.com" });
    const listSpy = vi
      .spyOn(documentsApi, "listDocuments")
      .mockRejectedValueOnce(new Error("Failed to load documents"))
      .mockResolvedValueOnce([
        {
          id: 7,
          documentType: "Mutual-NDA",
          status: "draft",
          createdAt: "2026-01-01T00:00:00Z",
          updatedAt: "2026-01-02T00:00:00Z",
        },
      ]);
    const testUser = userEvent.setup();

    render(<DocumentsPage />);

    await waitFor(() => expect(screen.getByText("Failed to load documents")).toBeInTheDocument());
    await testUser.click(screen.getByRole("button", { name: "Try again" }));

    expect(listSpy).toHaveBeenCalledTimes(2);
    expect(await screen.findByText("Mutual Non-Disclosure Agreement")).toBeInTheDocument();
    expect(screen.queryByText("Failed to load documents")).not.toBeInTheDocument();
  });
});
