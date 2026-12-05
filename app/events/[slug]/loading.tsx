export default function EventDetailLoading() {
  return (
    <div aria-busy="true" className="max-w-[780px] space-y-10">
      <div className="flex items-center justify-between gap-3">
        <div className="h-5 w-24 rounded-[6px] bg-[var(--color-surface)]" />
        <div className="h-11 w-36 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-20 rounded-[6px] bg-[var(--color-surface)]" />
        <div className="h-10 w-3/4 rounded-[6px] bg-[var(--color-surface)]" />
        <div className="h-5 w-1/2 rounded-[6px] bg-[var(--color-surface)]" />
      </div>
      <div className="aspect-[16/9] w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-20 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
        <div className="h-20 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      </div>
    </div>
  );
}
