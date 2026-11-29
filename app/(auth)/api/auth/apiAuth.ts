import { NextResponse } from "next/server";
import { getServerSession, Session } from "next-auth";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import prisma from "@/prisma/prisma";

export const STAFF = ["ADMIN", "SUBSCRIBER", "TEACHER"] as const;

export type AuthUser = Session["user"];
type AuthResult = { user: AuthUser; error?: undefined } | { error: NextResponse };

export const unauthorized = () =>
  NextResponse.json({ error: "Oturum açmanız gerekiyor" }, { status: 401 });

export const forbidden = () =>
  NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });

/**
 * Resolves the session for an API route. Returns `{ error }` (401/403) when
 * there is no session or the role is not in `roles` (omit `roles` to allow any
 * logged-in user).
 *
 *   const auth = await requireAuth(STAFF);
 *   if (auth.error) return auth.error;
 */
export async function requireAuth(roles?: readonly string[]): Promise<AuthResult> {
  const session = await getServerSession(authOptions);
  const user = session?.user;
  if (!user?.role) return { error: unauthorized() };
  if (roles && !roles.includes(user.role)) return { error: forbidden() };
  return { user };
}

export const isAdmin = (user: AuthUser) => user.role === "ADMIN";
export const isStudent = (user: AuthUser) => user.role === "STUDENT";

/** The logged-in student's Student.id, or null. */
export const sessionStudentId = (user: AuthUser): number | null => {
  const id = Number(user?.student?.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/** Never send password hashes/plaintext back to the browser. */
export const OMIT_PASSWORD = { password: true } as const;

/** Parses a JSON `where` query param. Returns undefined when absent, null when invalid. */
export const parseWhere = (raw: string | null): any | undefined | null => {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

// ---------------------------------------------------------------------------
// Tenant (subscriber) scoping: ADMIN sees everything, everyone else only rows
// belonging to their own subscriberId.
// ---------------------------------------------------------------------------

/** Prisma filter restricting rows to the caller's subscriber (undefined for ADMIN). */
export const tenantFilter = (
  user: AuthUser,
  field: string = "subscriberId",
): Record<string, any> | undefined => {
  if (isAdmin(user)) return undefined;
  // A non-admin without a subscriber must not match anything.
  return { [field]: user.subscriberId ?? -1 };
};

/** Combines a client-supplied `where` with the caller's tenant filter. */
export const scopeWhere = (
  user: AuthUser,
  where: Record<string, any> | undefined,
  field: string = "subscriberId",
) => {
  const scope = tenantFilter(user, field);
  if (!scope) return where;
  return where ? { AND: [where, scope] } : scope;
};

/**
 * Shared content (articles, categories, words): rows with a null subscriberId
 * are global and visible to everyone; others only to their own subscriber.
 */
export const scopeContentWhere = (
  user: AuthUser,
  where: Record<string, any> | undefined,
) => {
  if (isAdmin(user)) return where;
  const scope = {
    OR: [
      { subscriberId: null },
      ...(user.subscriberId ? [{ subscriberId: user.subscriberId }] : []),
    ],
  };
  return where ? { AND: [where, scope] } : scope;
};

/** subscriberId to persist on create/update: the session's for non-admins. */
export const tenantSubscriberId = (user: AuthUser, requested: unknown) => {
  if (isAdmin(user)) {
    const n = requested === null || requested === undefined || requested === ""
      ? undefined
      : Number(requested);
    return Number.isInteger(n) ? n : undefined;
  }
  return user.subscriberId ?? undefined;
};

type OwnedModel =
  | "article"
  | "category"
  | "words"
  | "class"
  | "teacher"
  | "student"
  | "user";

/**
 * True when the row exists and belongs to the caller's subscriber (always true
 * for ADMIN). Use before updating/deleting by id.
 */
export async function isOwned(
  user: AuthUser,
  model: OwnedModel,
  id: number,
): Promise<boolean> {
  if (isAdmin(user)) return true;
  if (!Number.isInteger(id)) return false;
  const row: { subscriberId: number | null } | null = await (
    prisma[model] as any
  ).findUnique({ where: { id }, select: { subscriberId: true } });
  return !!row && row.subscriberId != null && row.subscriberId === user.subscriberId;
}
