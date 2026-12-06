import { NextResponse } from "next/server";
import { StudyGroup } from "@prisma/client";

/*
 * Request parsing for the API routes. Request bodies are typed by the client,
 * not checked: a value is only passed to Prisma after these helpers have
 * turned it into what the query expects. An id that is an object (e.g.
 * `{ "gt": 0 }`) would otherwise reach Prisma as a filter and match every row.
 */

const badRequest = (error: string) =>
  NextResponse.json({ error }, { status: 400 });

/** A positive integer id from a number or a digit string, else null. */
export function parseId(value: unknown): number | null {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value)
        : NaN;
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

const isBlank = (value: unknown) =>
  value === undefined || value === null || value === "";

/** A required id: 400 "Zorunlu alanlar eksik." when missing, 400 when not an id. */
export function requireId(
  value: unknown,
): { id: number; error?: undefined } | { error: NextResponse } {
  if (isBlank(value)) return { error: badRequest("Zorunlu alanlar eksik.") };
  const id = parseId(value);
  return id ? { id } : { error: badRequest("Geçersiz kayıt numarası.") };
}

/** An optional id (e.g. "edit when given, create otherwise"): undefined when missing, 400 when not an id. */
export function optionalId(
  value: unknown,
): { id: number | undefined; error?: undefined } | { error: NextResponse } {
  if (isBlank(value)) return { id: undefined };
  const id = parseId(value);
  return id ? { id } : { error: badRequest("Geçersiz kayıt numarası.") };
}

/** The JSON object body, or a 400 for malformed JSON or a non-object body. */
export async function readJson(
  req: Request,
): Promise<{ body: Record<string, any>; error?: undefined } | { error: NextResponse }> {
  try {
    const body = await req.json();
    if (body && typeof body === "object" && !Array.isArray(body)) {
      return { body };
    }
  } catch {}
  return { error: badRequest("Geçersiz istek.") };
}

const STUDY_GROUPS = Object.values(StudyGroup) as string[];

/**
 * A list of study groups, as strings or `{ studyGroup }` objects (the forms
 * send either), or null when it isn't a list of known groups.
 */
export function parseStudyGroups(value: unknown): StudyGroup[] | null {
  if (!Array.isArray(value)) return null;
  const groups = value.map((item) =>
    typeof item === "string" ? item : item?.studyGroup,
  );
  return groups.every((g) => typeof g === "string" && STUDY_GROUPS.includes(g))
    ? (groups as StudyGroup[])
    : null;
}

/** A trimmed string, or undefined for anything that isn't a string. */
export const text = (value: unknown): string | undefined =>
  typeof value === "string" ? value.trim() : undefined;

/** A boolean, or undefined for anything else (leave the column unchanged). */
export const bool = (value: unknown): boolean | undefined =>
  typeof value === "boolean" ? value : undefined;

/** An ISO date string (as the forms send it) that parses, else undefined. */
export const dateText = (value: unknown): string | undefined =>
  typeof value === "string" && value && !Number.isNaN(Date.parse(value))
    ? value
    : undefined;
