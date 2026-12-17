export default function WorkspaceLoading() {
  return (
    <div
      aria-busy="true"
      className="w-full min-w-0 space-y-6 animate-pulse motion-reduce:animate-none"
    >
      <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="h-4 w-52 max-w-full rounded-[4px] bg-[var(--color-bg)]" />
        <div className="h-9 w-56 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
        <div className="h-4 w-80 max-w-full rounded-[4px] bg-[var(--color-bg)]" />
      </div>

      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4].map((tab) => (
          <div
            key={tab}
            className="h-11 w-28 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]"
          />
        ))}
      </div>

      <div className="h-52 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      <div className="h-48 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
    </div>
  );
}
