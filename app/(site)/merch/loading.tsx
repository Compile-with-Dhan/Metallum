export default function MerchLoading() {
  return (
    <div
      aria-busy="true"
      className="w-full min-w-0 space-y-10 animate-pulse motion-reduce:animate-none md:space-y-16"
    >
      <div className="max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="h-9 w-56 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
        <div className="h-4 w-80 max-w-full rounded-[6px] bg-[var(--color-bg)]" />
      </div>

      <div className="grid gap-6 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6 md:grid-cols-[minmax(0,360px)_1fr]">
        <div className="aspect-square w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
        <div className="space-y-4">
          <div className="h-6 w-28 rounded-[4px] bg-[var(--color-bg)]" />
          <div className="h-8 w-3/4 rounded-[6px] bg-[var(--color-bg)]" />
          <div className="h-4 w-full rounded-[4px] bg-[var(--color-bg)]" />
          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <div className="h-16 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
            <div className="h-16 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
