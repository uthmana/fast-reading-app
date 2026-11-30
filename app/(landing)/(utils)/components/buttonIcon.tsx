type Props = {
  /** "forward" = arrow right, "down" = chevron down */
  direction?: "forward" | "down";
};

/** Small trailing icon for `.btn` links; animates on button hover. */
export default function ButtonIcon({ direction = "forward" }: Props) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`btn-icon btn-icon-${direction}`}
    >
      {direction === "forward" ? (
        <path d="M4 10h12m-5-5 5 5-5 5" />
      ) : (
        <path d="m5 8 5 5 5-5" />
      )}
    </svg>
  );
}
