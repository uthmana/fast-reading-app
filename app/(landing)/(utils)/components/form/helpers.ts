import type { FieldValues, FormField } from "./types";

/** Empty value for every field. */
export function buildInitialValues(fields: readonly FormField[]): FieldValues {
  return Object.fromEntries(fields.map((f) => [f.key, ""]));
}

/** Trimmed values, ready for the API. */
export function buildPayload(
  fields: readonly FormField[],
  values: FieldValues,
): Record<string, string> {
  return Object.fromEntries(
    fields.map((f) => [f.key, (values[f.key] ?? "").trim()]),
  );
}

export function isFieldValid(field: FormField, value: string | undefined) {
  return !field.required || Boolean(value?.trim());
}
