import { ReactNode } from "react";
import { MdCheckCircle, MdError, MdInfo, MdWarning } from "react-icons/md";

const VARIANTS = {
  success: { box: "border-green-200 bg-green-50 text-green-700", Icon: MdCheckCircle },
  error: { box: "border-red-200 bg-red-50 text-red-700", Icon: MdError },
  warning: { box: "border-amber-200 bg-amber-50 text-amber-800", Icon: MdWarning },
  info: {
    box: "border-brand-tertiary-100 bg-brand-tertiary-10 text-brand-primary-100",
    Icon: MdInfo,
  },
};

type Props = {
  variant: keyof typeof VARIANTS;
  children: ReactNode;
  className?: string;
};

/** Inline alert for operation results; errors are announced immediately. */
export default function StatusMessage({ variant, children, className = "" }: Props) {
  const { box, Icon } = VARIANTS[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${box} ${className}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

/** Small spinner for buttons; the button label says what's happening. */
export const Spinner = () => (
  <span
    aria-hidden="true"
    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
  />
);
