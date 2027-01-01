export function SlashDivider() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 py-1">
      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#4169E1]/70" />
      <svg
        width="36"
        height="10"
        viewBox="0 0 36 10"
        fill="none"
        className="shrink-0 text-[var(--color-muted)]"
      >
        <line x1="2" y1="9" x2="10" y2="1" stroke="currentColor" strokeWidth="1.25" />
        <line x1="14" y1="9" x2="22" y2="1" stroke="currentColor" strokeWidth="1.25" />
        <line x1="26" y1="9" x2="34" y2="1" stroke="currentColor" strokeWidth="1.25" />
      </svg>
      <div className="h-[1px] flex-1 bg-gradient-to-r from-[#6C8CFF]/70 to-transparent" />
    </div>
  );
}
