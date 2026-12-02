import { ReactElement } from "react";
import Icon from "../icons/Icon";

type ButtonProps = {
  type?: "button" | "submit" | "reset";
  text?: string;
  onClick?: (e: React.FormEvent) => void;
  className?: string;
  isSubmiting?: boolean;
  disabled?: boolean;
  icon?: ReactElement;
  loading?: boolean;
  iconPosition?: "left" | "right";
};

export default function Button({
  type = "button",
  text,
  onClick,
  className,
  disabled,
  isSubmiting,
  icon,
  loading,
  iconPosition = "left",
  ...rest
}: ButtonProps) {
  // Only add the default colour when the caller sets none: Tailwind orders
  // colour classes by the config, not the class string, so it could win.
  const hasBg = /(^|\s)!?bg-/.test(className ?? "");
  return (
    <button
      disabled={isSubmiting || disabled}
      type={type}
      onClick={onClick}
      className={`${
        hasBg ? "" : "bg-brand-primary-100 hover:bg-brand-primary-150"
      } flex items-center justify-center gap-2 text-white px-4 py-2 rounded w-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 ${
        disabled ? "opacity-30" : ""
      } ${className ?? ""} ${iconPosition === "right" ? "flex-row-reverse" : ""}`}
      {...rest}
    >
      {icon}
      {isSubmiting || loading ? (
        <Icon name="loading" className="w-6 h-6 text-white" />
      ) : (
        text
      )}
    </button>
  );
}
