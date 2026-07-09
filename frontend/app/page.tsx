"use client";

import { useMemo, useState } from "react";
import { NdaForm } from "@/components/nda-form";
import { NdaPreview } from "@/components/nda-preview";
import { buildFullNdaMarkdown } from "@/lib/build-nda-document";
import { defaultNdaFormValues, type NdaFormValues } from "@/lib/nda-types";

export default function Home() {
  const [values, setValues] = useState<NdaFormValues>(defaultNdaFormValues);
  const markdown = useMemo(() => buildFullNdaMarkdown(values), [values]);

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950 print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Mutual NDA Creator
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Fill in the form to generate a Common Paper Mutual NDA.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Download PDF
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-2">
        <section aria-label="NDA form" className="print:hidden">
          <NdaForm values={values} onChange={setValues} />
        </section>
        <section aria-label="NDA preview">
          <NdaPreview markdown={markdown} />
        </section>
      </main>
    </div>
  );
}
