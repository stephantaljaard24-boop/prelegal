"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { type User } from "@/lib/auth";
import { listDocuments, type DocumentSummary } from "@/lib/documents-api";
import { getDocumentDefinition } from "@/lib/documents/registry";

export default function DocumentsPage() {
  return <AuthGate>{(user) => <DocumentsDashboard user={user} />}</AuthGate>;
}

function documentLabel(documentType: string): string {
  return getDocumentDefinition(documentType)?.catalogName ?? documentType;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString();
}

function DocumentsDashboard({ user }: { user: User }) {
  const [documents, setDocuments] = useState<DocumentSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = useCallback(() => {
    listDocuments()
      .then((docs) => {
        setDocuments(docs);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load documents"));
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  function retry() {
    setDocuments(null);
    setError(null);
    fetchDocuments();
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <AppHeader user={user} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-[#032147] dark:text-zinc-100">My Documents</h1>
          <Link
            href="/"
            className="rounded-md bg-[#753991] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            New document
          </Link>
        </div>

        {documents === null && !error && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
        )}

        {error && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Try again
            </button>
          </div>
        )}

        {documents !== null && documents.length === 0 && (
          <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
            <p className="mb-3 text-sm text-[#888888]">You haven&apos;t started any documents yet.</p>
            <Link href="/" className="text-sm font-medium text-[#209dd7] underline">
              Start a new document
            </Link>
          </div>
        )}

        {documents !== null && documents.length > 0 && (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {documents.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/?documentId=${doc.id}`}
                  className="block rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h2 className="font-semibold text-[#032147] dark:text-zinc-100">
                      {documentLabel(doc.documentType)}
                    </h2>
                    <span
                      className={
                        doc.status === "draft"
                          ? "rounded-full bg-[#ecad0a]/20 px-2 py-0.5 text-xs font-medium text-[#032147] dark:text-zinc-100"
                          : "rounded-full bg-[#209dd7]/20 px-2 py-0.5 text-xs font-medium text-[#032147] dark:text-zinc-100"
                      }
                    >
                      {doc.status === "draft" ? "Draft" : "Finished"}
                    </span>
                  </div>
                  <p className="text-xs text-[#888888]">
                    Created {formatDate(doc.createdAt)} · Updated {formatDate(doc.updatedAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
