export default function ProfileLoading() {
  return (
    <div aria-busy="true" className="max-w-[780px] space-y-10">
      <div className="h-10 w-40 rounded-[6px] bg-[var(--color-surface)]" />
      <div className="h-28 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      <div className="h-36 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
      <div className="h-28 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]" />
    </div>
  );
}
