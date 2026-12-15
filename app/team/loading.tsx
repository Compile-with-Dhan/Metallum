export default function TeamLoading() {
  return (
    <div
      aria-busy="true"
      className="w-full min-w-0 space-y-10 animate-pulse motion-reduce:animate-none md:space-y-16"
    >
      <div className="max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="h-9 w-40 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
        <div className="h-4 w-80 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
      </div>

      {[1, 2].map((group) => (
        <div
          key={group}
          className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6"
        >
          <div className="h-6 w-48 rounded-[4px] bg-[var(--color-bg)]" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-24 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
            <div className="h-24 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
