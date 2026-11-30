import { reassurances } from "../constants/landingContent";

type Props = {
  className?: string;
  tone?: "light" | "dark";
};

export default function ReassuranceRow({ className = "", tone = "light" }: Props) {
  const text = tone === "light" ? "text-brand-tertiary-50" : "text-gray-700";
  return (
    <ul
      className={`flex flex-wrap gap-x-5 gap-y-2 text-sm ${text} ${className}`}
      aria-label="Platform özellikleri"
    >
      {reassurances.map((item) => (
        <li key={item} className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-4 w-4 flex-shrink-0 text-brand-secondary-150"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
              clipRule="evenodd"
            />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}
