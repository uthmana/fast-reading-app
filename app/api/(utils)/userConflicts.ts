import { NextResponse } from "next/server";
import prisma from "@/prisma/prisma";
import {
  extractPrismaErrMsg,
  UNIQUE_FIELD_MESSAGES,
} from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";

/** The User fields that must be unique, as the forms name them. */
type UniqueUserFields = {
  username?: string | null;
  email?: string | null;
  tcId?: string | null;
};
type UniqueKey = keyof UniqueUserFields;
const UNIQUE_KEYS: UniqueKey[] = ["username", "email", "tcId"];

/** Field key → message, for each field whose value is already taken. */
export type FieldErrors = Partial<Record<UniqueKey, string>>;

const SEVERAL_TAKEN =
  "Bazı bilgiler başka bir kullanıcıda kayıtlı. İşaretli alanları kontrol edin.";

/**
 * A blank optional value (e-mail, TC no) as null. Unique columns allow many
 * nulls but only one "", so a blank must never be stored as "".
 */
export const blankToNull = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : null;

/**
 * Which of `values` already belong to another user (all of them, not just
 * the first). `excludeUserId`: the user being edited, who may keep theirs.
 */
export async function findUserConflicts(
  values: UniqueUserFields,
  excludeUserId?: number,
): Promise<FieldErrors> {
  // Only plain strings: an object such as { startsWith: "a" } would become a
  // Prisma filter and turn "already taken" into a username search.
  const wanted = UNIQUE_KEYS.filter(
    (key) => typeof values[key] === "string" && values[key],
  );
  if (!wanted.length) return {};

  const others = await prisma.user.findMany({
    where: {
      OR: wanted.map((key) => ({ [key]: values[key] })),
      ...(excludeUserId ? { NOT: { id: excludeUserId } } : null),
    },
    select: { username: true, email: true, tcId: true },
  });

  const fields: FieldErrors = {};
  for (const key of wanted) {
    if (others.some((user) => user[key] === values[key])) {
      fields[key] = UNIQUE_FIELD_MESSAGES[key];
    }
  }
  return fields;
}

/**
 * 409 naming the taken fields, so the form can mark each one:
 * `{ error, fields: { username: "Bu kullanıcı adı zaten kullanılıyor." } }`.
 */
export function conflictResponse(fields: FieldErrors) {
  const messages = Object.values(fields);
  return NextResponse.json(
    { error: messages.length === 1 ? messages[0] : SEVERAL_TAKEN, fields },
    { status: 409 },
  );
}

/**
 * Catch-all for a failed user save: a unique-value clash that slipped past
 * `findUserConflicts` (two saves at once) names its field; anything else
 * reports what really went wrong instead of "already registered".
 */
export function saveErrorResponse(err: unknown) {
  console.error(err);
  const { userMessage, field } = extractPrismaErrMsg(err);
  if (field && (UNIQUE_KEYS as string[]).includes(field)) {
    return conflictResponse({ [field]: userMessage });
  }
  return NextResponse.json({ error: userMessage }, { status: 500 });
}
