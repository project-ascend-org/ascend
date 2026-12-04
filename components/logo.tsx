// The Project Ascend chevron mark, drawn in the current text color.
// Decorative: place it next to the product name.
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 149.6"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M5 100.1 L50 11.1 L95 100.1" strokeLinejoin="miter" />
      <path d="M72.5 55.6 L27.5 144.6" />
    </svg>
  );
}
