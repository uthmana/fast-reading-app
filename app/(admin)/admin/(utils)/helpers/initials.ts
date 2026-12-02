/** Initials from a Turkish name, e.g. "ayşe yılmaz" → "AY". */
export const initials = (name?: string | null) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toLocaleUpperCase("tr-TR"))
    .join("") || "?";
