export default function EventsLoading() {
  return (
    <div
      aria-busy="true"
      className="w-full min-w-0 space-y-10 animate-pulse motion-reduce:animate-none md:space-y-16"
    >
      <div className="space-y-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="h-9 w-48 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
        <div className="h-4 w-96 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
        <div className="flex flex-wrap gap-2 pt-2">
          <div className="h-11 w-24 rounded-[6px] bg-[var(--color-bg)]" />
          <div className="h-11 w-32 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
          <div className="h-11 w-32 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="aspect-[4/5] w-full rounded-[6px] bg-[var(--color-bg)]" />
            <div className="h-5 w-2/3 rounded-[4px] bg-[var(--color-bg)]" />
            <div className="h-4 w-full rounded-[4px] bg-[var(--color-bg)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
