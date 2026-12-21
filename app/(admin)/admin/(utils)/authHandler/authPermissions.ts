export const authPermissions: Record<string, Record<string, string[]>> = {
  ADMIN: {
    dashboard: ["view"],
    classes: ["view", "create", "edit", "delete"],
    students: ["view", "create", "edit", "delete"],
    teachers: ["view", "create", "edit", "delete"],
    // Default course lessons are global: only ADMIN edits them.
    lessons: ["view", "edit"],
    category: ["view", "create", "edit", "delete"],
    articles: ["view", "create", "edit", "delete"],
    words: ["view", "create", "edit", "delete"],
    users: ["view", "create", "edit", "delete"],
    billing: ["view", "create", "edit", "delete"],
    registration: ["view", "create", "edit", "delete"],
    videos: ["view", "create", "edit", "delete"],
    datatransfers: ["view", "create", "edit", "delete"],
  },
  SUBSCRIBER: {
    classes: ["view", "create", "edit", "delete"],
    students: ["view", "create", "edit", "delete"],
    teachers: ["view", "create", "edit", "delete"],
    category: ["view", "create", "edit", "delete"],
    articles: ["view", "create", "edit", "delete"],
    words: ["view", "create", "edit", "delete"],
    users: ["view"],
    billing: ["view"],
    registration: [],
  },
  TEACHER: {
    classes: ["view", "create", "edit", "delete"],
    students: ["view", "create", "edit", "delete"],
    teachers: ["view"],
    category: ["view", "create", "edit", "delete"],
    articles: ["view", "create", "edit", "delete"],
    words: ["view", "create", "edit", "delete"],
    users: ["view"],
    billing: ["view"],
    registration: [],
  },
};

/** Whether `role` may view the admin page at `path` (e.g. "/admin/students"). */
export const canViewPage = (role: string | undefined, path?: string) => {
  if (!path || !role) return false;
  const page = path.split("/")[2] || "dashboard";
  return authPermissions[role]?.[page]?.includes("view") ?? false;
};
