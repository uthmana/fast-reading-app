import { MdLock, MdPerson } from "react-icons/md";

type Props = {
  userInfo: {
    name: string;
    username: string;
    password: string;
  };
};

/** Initials from a Turkish name, e.g. "ayşe yılmaz" → "AY". */
const initials = (name?: string) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toLocaleUpperCase("tr-TR"))
    .join("") || "?";

/**
 * Name with login details for the students table. The password is shown on
 * purpose: admins copy it to share with the student.
 */
export default function UserInfo({ userInfo }: Props) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-tertiary-50 text-xs font-semibold text-brand-primary-100"
      >
        {initials(userInfo?.name)}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold text-brand-primary-200">
          {userInfo?.name}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
          <span
            className="inline-flex items-center gap-1"
            title="Kullanıcı adı"
          >
            <MdPerson
              className="h-3.5 w-3.5 text-gray-400"
              aria-hidden="true"
            />
            <span className="sr-only">Kullanıcı adı:</span>
            {userInfo?.username}
          </span>
          <span className="inline-flex items-center gap-1" title="Şifre">
            <MdLock className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
            <span className="sr-only">Şifre:</span>
            <span className="font-mono">{userInfo?.password}</span>
          </span>
        </span>
      </span>
    </span>
  );
}
