// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { getDocument, listDocuments, updateDocument } from "./documents-api";
import * as authModule from "./auth";

describe("documents-api", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lists documents", async () => {
    const requestSpy = vi.spyOn(authModule, "request").mockResolvedValue([]);

    await listDocuments();

    expect(requestSpy).toHaveBeenCalledWith("/api/documents");
  });

  it("gets a document by id", async () => {
    const requestSpy = vi.spyOn(authModule, "request").mockResolvedValue({});

    await getDocument(42);

    expect(requestSpy).toHaveBeenCalledWith("/api/documents/42");
  });

  it("updates a document", async () => {
    const requestSpy = vi.spyOn(authModule, "request").mockResolvedValue({});

    await updateDocument(42, { status: "finished" });

    expect(requestSpy).toHaveBeenCalledWith("/api/documents/42", {
      method: "PUT",
      body: JSON.stringify({ status: "finished" }),
    });
  });
});
