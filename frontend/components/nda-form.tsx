"use client";

import type { NdaFormValues } from "@/lib/nda-types";
import { PartyFields } from "./party-fields";

interface NdaFormProps {
  values: NdaFormValues;
  onChange: (values: NdaFormValues) => void;
}

export function NdaForm({ values, onChange }: NdaFormProps) {
  function set<K extends keyof NdaFormValues>(key: K, value: NdaFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <form className="space-y-6" onSubmit={(event) => event.preventDefault()}>
      <div>
        <label htmlFor="purpose" className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Purpose
        </label>
        <p className="mb-1 text-xs text-zinc-500 dark:text-zinc-400">
          How Confidential Information may be used
        </p>
        <textarea
          id="purpose"
          rows={2}
          value={values.purpose}
          onChange={(event) => set("purpose", event.target.value)}
          className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      <div>
        <label htmlFor="effectiveDate" className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Effective Date
        </label>
        <input
          id="effectiveDate"
          type="text"
          placeholder="Today's date"
          value={values.effectiveDate}
          onChange={(event) => set("effectiveDate", event.target.value)}
          className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">MNDA Term</legend>
        <div className="flex items-center gap-2">
          <input
            id="mndaTermExpires"
            type="radio"
            name="mndaTermType"
            checked={values.mndaTermType === "expires"}
            onChange={() => set("mndaTermType", "expires")}
          />
          <label htmlFor="mndaTermExpires" className="text-sm text-zinc-700 dark:text-zinc-300">
            Expires
          </label>
          <input
            type="text"
            aria-label="MNDA term years"
            value={values.mndaTermYears}
            disabled={values.mndaTermType !== "expires"}
            onChange={(event) => set("mndaTermYears", event.target.value)}
            className="w-16 rounded-md border border-zinc-300 px-2 py-1 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <span className="text-sm text-zinc-700 dark:text-zinc-300">year(s) from Effective Date</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="mndaTermPerpetual"
            type="radio"
            name="mndaTermType"
            checked={values.mndaTermType === "perpetual"}
            onChange={() => set("mndaTermType", "perpetual")}
          />
          <label htmlFor="mndaTermPerpetual" className="text-sm text-zinc-700 dark:text-zinc-300">
            Continues until terminated
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Term of Confidentiality
        </legend>
        <div className="flex items-center gap-2">
          <input
            id="confidentialityYears"
            type="radio"
            name="confidentialityTermType"
            checked={values.confidentialityTermType === "years"}
            onChange={() => set("confidentialityTermType", "years")}
          />
          <label htmlFor="confidentialityYears" className="text-sm text-zinc-700 dark:text-zinc-300">
            Expires
          </label>
          <input
            type="text"
            aria-label="Term of confidentiality years"
            value={values.confidentialityTermYears}
            disabled={values.confidentialityTermType !== "years"}
            onChange={(event) => set("confidentialityTermYears", event.target.value)}
            className="w-16 rounded-md border border-zinc-300 px-2 py-1 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <span className="text-sm text-zinc-700 dark:text-zinc-300">year(s) from Effective Date</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="confidentialityPerpetual"
            type="radio"
            name="confidentialityTermType"
            checked={values.confidentialityTermType === "perpetual"}
            onChange={() => set("confidentialityTermType", "perpetual")}
          />
          <label htmlFor="confidentialityPerpetual" className="text-sm text-zinc-700 dark:text-zinc-300">
            In perpetuity
          </label>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="governingLaw" className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Governing Law (state)
          </label>
          <input
            id="governingLaw"
            type="text"
            placeholder="Delaware"
            value={values.governingLaw}
            onChange={(event) => set("governingLaw", event.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div>
          <label htmlFor="jurisdiction" className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Jurisdiction
          </label>
          <input
            id="jurisdiction"
            type="text"
            placeholder="New Castle, DE"
            value={values.jurisdiction}
            onChange={(event) => set("jurisdiction", event.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="modifications"
          className="mb-1 block text-sm font-medium text-zinc-900 dark:text-zinc-100"
        >
          MNDA Modifications
        </label>
        <p className="mb-1 text-xs text-zinc-500 dark:text-zinc-400">Optional</p>
        <textarea
          id="modifications"
          rows={2}
          value={values.modifications}
          onChange={(event) => set("modifications", event.target.value)}
          className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      <PartyFields label="Party 1" values={values.party1} onChange={(party1) => set("party1", party1)} />
      <PartyFields label="Party 2" values={values.party2} onChange={(party2) => set("party2", party2)} />
    </form>
  );
}
