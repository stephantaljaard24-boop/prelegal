"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { DocumentChat } from "@/components/document-chat";
import { DocumentPreview } from "@/components/document-preview";
import { signout, type User } from "@/lib/auth";
import { getDocumentDefinition } from "@/lib/documents/registry";

export default function Home() {
  return <AuthGate>{(user) => <DocumentCreator user={user} />}</AuthGate>;
}

function DocumentCreator({ user }: { user: User }) {
  const router = useRouter();
  const [documentType, setDocumentType] = useState<string | null>(null);
  const [values, setValues] = useState<unknown>(null);

  const definition = documentType ? getDocumentDefinition(documentType) : undefined;
  const markdown = useMemo(() => {
    if (!definition || values === null) return "";
    return definition.buildMarkdown(values);
  }, [definition, values]);

  async function handleSignOut() {
    await signout();
    router.replace("/login");
  }

  function handleDocumentResolved(nextDocumentType: string, initialValues: unknown) {
    setDocumentType(nextDocumentType);
    setValues(initialValues);
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950 print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {definition ? definition.catalogName : "Draft an Agreement"}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Chat with the assistant to generate your document.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[#888888]">{user.email}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!definition}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Download PDF
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-2">
        <section aria-label="Document chat" className="print:hidden lg:h-[calc(100vh-10rem)]">
          <DocumentChat
            documentType={documentType}
            values={values}
            onValuesChange={setValues}
            onDocumentResolved={handleDocumentResolved}
          />
        </section>
        <section aria-label="Document preview">
          <DocumentPreview markdown={markdown} />
        </section>
      </main>
    </div>
  );
}
