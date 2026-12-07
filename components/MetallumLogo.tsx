export function MetallumLogo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points="18,2 32,10 32,26 18,34 4,26 4,10"
        fill="var(--color-surface)"
        stroke="var(--color-accent)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon
        points="18,6 28,12 28,24 18,30 8,24 8,12"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 24V13L18 19.5L24.5 13V24"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
      <polygon points="18,9.5 20,12 18,14.5 16,12" fill="var(--color-accent)" />
    </svg>
  );
}
