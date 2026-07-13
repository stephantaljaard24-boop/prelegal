/** Applies an AI-extracted value onto the current form state, never clobbering an
 * already-known value with something the AI hasn't confirmed yet (null/empty). */
export function mergeValue<T>(current: T, incoming: T | null | undefined): T {
  if (incoming === null || incoming === undefined) return current;
  if (typeof incoming === "string" && incoming.trim().length === 0) return current;
  return incoming;
}

/** Merges a flat string-keyed form (every field is a plain string) field by field. */
export function mergeFlatFields<V extends object>(
  current: V,
  incoming: Partial<Record<keyof V, string | null | undefined>> | null | undefined,
): V {
  if (!incoming) return current;
  const currentValues = current as Record<string, string>;
  const incomingValues = incoming as Record<string, string | null | undefined>;
  const result: Record<string, string> = { ...currentValues };
  for (const key of Object.keys(currentValues)) {
    result[key] = mergeValue(currentValues[key], incomingValues[key]);
  }
  return result as V;
}
