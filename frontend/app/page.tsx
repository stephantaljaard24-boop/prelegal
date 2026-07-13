"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { DocumentChat } from "@/components/document-chat";
import { DocumentPreview } from "@/components/document-preview";
import { type User } from "@/lib/auth";
import { getDocument, updateDocument } from "@/lib/documents-api";
import { getDocumentDefinition } from "@/lib/documents/registry";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}

function HomeContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("documentId");

  // Remounting on documentId change (rather than reacting to it inside
  // DocumentCreator) resets all state for free when navigating between
  // documents, without ever needing to setState synchronously in an effect.
  return (
    <AuthGate>{(user) => <DocumentCreator key={requestedId ?? "new"} user={user} requestedId={requestedId} />}</AuthGate>
  );
}

function DocumentCreator({ user, requestedId }: { user: User; requestedId: string | null }) {
  const [documentId, setDocumentId] = useState<number | null>(null);
  const [documentType, setDocumentType] = useState<string | null>(null);
  const [values, setValues] = useState<unknown>(null);
  const [status, setStatus] = useState<"draft" | "finished">("draft");
  const [loadingExisting, setLoadingExisting] = useState(requestedId !== null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!requestedId) return;
    let cancelled = false;

    getDocument(Number(requestedId))
      .then((doc) => {
        if (cancelled) return;
        setDocumentId(doc.id);
        setDocumentType(doc.documentType);
        setValues(doc.fields);
        setStatus(doc.status);
        setLoadingExisting(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load document");
        setLoadingExisting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestedId]);

  const definition = documentType ? getDocumentDefinition(documentType) : undefined;
  const markdown = useMemo(() => {
    if (!definition || values === null) return "";
    return definition.buildMarkdown(values);
  }, [definition, values]);

  function handleDocumentResolved(nextDocumentType: string, initialValues: unknown) {
    setDocumentType(nextDocumentType);
    setValues(initialValues);
  }

  async function handleMarkFinished() {
    if (documentId === null) return;
    const updated = await updateDocument(documentId, { status: "finished" });
    setStatus(updated.status);
  }

  if (loadingExisting) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
        Loading…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-sm">
        <p className="text-red-600">{loadError}</p>
        <Link href="/documents" className="text-[#209dd7] underline">
          Back to My documents
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <AppHeader
        user={user}
        title={definition ? definition.catalogName : "Draft an Agreement"}
        subtitle="Chat with the assistant to generate your document."
        onDownload={() => window.print()}
        downloadDisabled={!definition}
        onMarkFinished={documentId !== null && status === "draft" ? handleMarkFinished : undefined}
        markFinishedDisabled={!definition}
      />

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-2">
        <section aria-label="Document chat" className="print:hidden lg:h-[calc(100vh-10rem)]">
          <DocumentChat
            documentType={documentType}
            documentId={documentId}
            values={values}
            onValuesChange={setValues}
            onDocumentResolved={handleDocumentResolved}
            onDocumentIdChange={setDocumentId}
          />
        </section>
        <section aria-label="Document preview">
          <DocumentPreview markdown={markdown} />
        </section>
      </main>
    </div>
  );
}
