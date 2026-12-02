import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { authPermissions, canViewPage } from "./authPermissions";

export const useAuthHandler = () => {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const auth = useMemo(() => {
    if (status === "loading") {
      return {
        loading: true,
        canView: false,
        canCreate: false,
        canEdit: false,
        canDelete: false,
        userData: undefined,
        canViewMenu: () => false,
      };
    }

    const role = session?.user?.role || "";
    const pageName = pathname?.split("/")?.[2] || "dashboard";
    const permissions = authPermissions[role]?.[pageName] || [];

    return {
      loading: false,
      canView: permissions.includes("view"),
      canCreate: permissions.includes("create"),
      canEdit: permissions.includes("edit"),
      canDelete: permissions.includes("delete"),
      userData: session?.user,

      canViewMenu: (page: string) => canViewPage(role, page),
    };
  }, [session, status, pathname]);

  return auth;
};
