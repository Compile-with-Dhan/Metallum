import type { DetailRow } from "@/content/site";

export function valueOrTba(value: string | undefined): string {
  return value && value.trim().length > 0 ? value : "TBA";
}

export function PanelDetailList({ rows }: { rows: DetailRow[] }) {
  return (
    <dl className="divide-y divide-[var(--color-border)] rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
      {rows.map((row) => (
        <div key={row.label} className="min-w-0 space-y-1 p-4">
          <dt className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            {row.label}
          </dt>
          <dd className="hud-wrap-anywhere text-[14px] leading-relaxed text-[var(--color-text)]">
            {valueOrTba(row.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
