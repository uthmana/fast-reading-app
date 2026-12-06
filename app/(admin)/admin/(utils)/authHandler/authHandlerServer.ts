import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions as nextAuthOptions } from "@/app/(auth)/api/auth/authOptions";
import { authPermissions } from "./authPermissions";

/** The session, read once per server render (the layout and the page both need it). */
export const getAdminSession = cache(() => getServerSession(nextAuthOptions));

export async function getAuthHandlerServer(pathname?: string, action?: string) {
  const session = await getAdminSession();

  // A blocked account gets no permissions, so its pages redirect away even
  // on client navigation, where the layout doesn't render again.
  const role = session?.user?.blocked ? "" : (session?.user?.role ?? "");
  const pageName = pathname ?? "";

  const userPermissions = authPermissions[role]?.[pageName] ?? [];

  return {
    userData: session?.user,

    canView: userPermissions.includes("view"),
    canCreate: userPermissions.includes("create"),
    canEdit: userPermissions.includes("edit"),
    canDelete: userPermissions.includes("delete"),

    canViewMenu: authPermissions[role]?.[pageName]?.includes("view") ?? false,
    hasPermission: action
      ? authPermissions[role]?.[pageName]?.includes(action)
      : false,
  };
}
