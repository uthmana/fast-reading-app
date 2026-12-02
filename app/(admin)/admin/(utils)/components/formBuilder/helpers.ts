import { convertToISO8601 } from "../../helpers";
import type { FieldValues, FormField, OptionIds } from "./types";

const isMultiple = (field: FormField) =>
  field.type === "select" && Boolean(field.multipleSelect);

/** Config defaults, overridden by the record being edited. */
export function buildInitialValues(
  fields: readonly FormField[],
  data?: Record<string, any>,
): FieldValues {
  const values: FieldValues = {};
  for (const field of fields) {
    const fromData = data?.[field.key];
    values[field.key] =
      fromData !== undefined
        ? isMultiple(field)
          ? fromData
          : fromData?.toString()
        : field.value.value;
  }
  return values;
}

/** Initial ids for selects whose options load from another field's value. */
export function buildInitialOptionIds(
  fields: readonly FormField[],
  values: FieldValues,
): OptionIds {
  const optionIds: OptionIds = {};
  for (const field of fields) {
    if (field.type !== "select" || field.optionId === undefined) continue;
    const parent = fields.find(
      (f) => f.type === "select" && f.dependentKey === field.key,
    );
    const parentValue = parent ? values[parent.key] : undefined;
    optionIds[field.key] =
      field.value.type === "number" && parentValue
        ? parseInt(parentValue.toString())
        : null;
  }
  return optionIds;
}

/** Converts the field values to the types the API expects. */
export function buildPayload(
  fields: readonly FormField[],
  values: FieldValues,
): Record<string, any> {
  const payload: Record<string, any> = {};
  for (const field of fields) {
    let val: any = values[field.key];

    switch (field.value.type) {
      case "number":
        val = Number(val);
        break;
      case "boolean":
        val = val === "true" || val === true;
        break;
      case "date":
        val = convertToISO8601(val);
        break;
      case "multipleSelect":
        val = Array.isArray(val) ? val : [];
        break;
      default:
        val = Array.isArray(val) ? val : val?.toString()?.trim();
    }

    payload[field.key] = val;
  }
  return payload;
}

export function isFieldValid(field: FormField, value: any): boolean {
  if (!field.required) return true;
  if (isMultiple(field)) return Array.isArray(value) && value.length > 0;
  return Boolean(value);
}
