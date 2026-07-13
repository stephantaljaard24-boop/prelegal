export const PLACEHOLDER = "[Fill in]";

export function fallback(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : PLACEHOLDER;
}

/**
 * Default fillable summary page for documents that don't have a bespoke Cover
 * Page/Order Form design of their own: one heading + value per field, in the
 * order the fields are declared.
 */
export function genericCoverPage(title: string, fields: { label: string; value: string }[]): string {
  const sections = fields.map((field) => `### ${field.label}\n\n${fallback(field.value)}`).join("\n\n");
  return `# ${title}\n\n${sections}\n`;
}

/** Replaces every `{{TOKEN}}` in a standard-terms template with its field value (or a placeholder). */
export function substituteTokens<V extends object>(
  template: string,
  values: V,
  tokenToField: Record<string, keyof V>,
): string {
  const fieldValues = values as Record<string, string>;
  let result = template;
  for (const [token, key] of Object.entries(tokenToField)) {
    result = result.replaceAll(`{{${token}}}`, fallback(fieldValues[key as string]));
  }
  return result;
}
