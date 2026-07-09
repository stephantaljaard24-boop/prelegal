import type { PartyDetails } from "@/lib/nda-types";

interface PartyFieldsProps {
  label: string;
  values: PartyDetails;
  onChange: (values: PartyDetails) => void;
}

const fieldLabels: { key: keyof PartyDetails; label: string; placeholder: string }[] = [
  { key: "company", label: "Company", placeholder: "Acme, Inc." },
  { key: "printName", label: "Print Name", placeholder: "Jane Doe" },
  { key: "title", label: "Title", placeholder: "General Counsel" },
  { key: "noticeAddress", label: "Notice Address", placeholder: "legal@acme.com" },
  { key: "signatureName", label: "Signature (typed name)", placeholder: "Jane Doe" },
  { key: "date", label: "Date", placeholder: "January 1, 2026" },
];

export function PartyFields({ label, values, onChange }: PartyFieldsProps) {
  return (
    <fieldset className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <legend className="px-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {label}
      </legend>
      {fieldLabels.map(({ key, label: fieldLabel, placeholder }) => (
        <div key={key}>
          <label
            htmlFor={`${label}-${key}`}
            className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            {fieldLabel}
          </label>
          <input
            id={`${label}-${key}`}
            type="text"
            value={values[key]}
            placeholder={placeholder}
            onChange={(event) => onChange({ ...values, [key]: event.target.value })}
            className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      ))}
    </fieldset>
  );
}
