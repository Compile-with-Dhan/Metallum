export default function AccommodationLoading() {
  return (
    <div aria-busy="true" className="max-w-[780px] space-y-10">
      <div className="space-y-3">
        <div className="h-10 w-56 rounded-[6px] bg-[var(--color-surface)]" />
        <div className="h-5 w-3/4 rounded-[6px] bg-[var(--color-surface)]" />
      </div>
      <div className="h-80 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      <div className="h-44 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
    </div>
  );
}
