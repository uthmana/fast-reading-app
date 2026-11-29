import { NextResponse } from "next/server";

export type FieldType = "int" | "string" | "boolean";
export type Filter = Record<string, number | string | boolean>;

type FilterResult =
  | { filter: Filter | undefined; error?: undefined }
  | { error: NextResponse };

const invalid = (): { error: NextResponse } => ({
  error: NextResponse.json(
    { error: "Invalid 'where' parameter" },
    { status: 400 },
  ),
});

const coerce = (type: FieldType, value: unknown) => {
  switch (type) {
    case "int": {
      const n =
        typeof value === "number"
          ? value
          : typeof value === "string" && /^-?\d+$/.test(value.trim())
            ? Number(value)
            : NaN;
      return Number.isSafeInteger(n) ? n : undefined;
    }
    case "string":
      return typeof value === "string" && value.length > 0 ? value : undefined;
    case "boolean":
      if (typeof value === "boolean") return value;
      if (value === "true") return true;
      if (value === "false") return false;
      return undefined;
  }
};

/**
 * Parses a JSON `?where=` param into a plain equality filter, accepting only
 * the fields in `allowed`, each holding a single primitive of the declared
 * type. Operators (`{ contains: … }`), relations, arrays, unknown keys and
 * malformed JSON are rejected with a 400, so callers can never filter on
 * fields like `password` or build arbitrary Prisma queries.
 *
 *   const parsed = parseFilter(searchParams.get("where"), { wpc: "int" });
 *   if (parsed.error) return parsed.error;
 *   parsed.filter // { wpc: 1 } | undefined
 */
export function parseFilter(
  raw: string | null,
  allowed: Record<string, FieldType>,
): FilterResult {
  if (!raw) return { filter: undefined };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return invalid();
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return invalid();
  }

  const filter: Filter = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (!Object.prototype.hasOwnProperty.call(allowed, key)) return invalid();
    const coerced = coerce(allowed[key], value);
    if (coerced === undefined) return invalid();
    filter[key] = coerced;
  }
  return { filter: Object.keys(filter).length ? filter : undefined };
}
