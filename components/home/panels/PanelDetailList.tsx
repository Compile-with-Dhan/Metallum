import type { DetailRow } from "@/content/site";

export function valueOrTba(value: string | undefined): string {
  return value && value.trim().length > 0 ? value : "TBA";
}

export function PanelDetailList({ rows }: { rows: DetailRow[] }) {
  return (
    <dl className="divide-y divide-[var(--color-border)] rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md shadow-[inset_0_1px_0_var(--color-specular),0_5px_0_rgba(0,0,0,0.14),0_18px_30px_-14px_rgba(0,0,0,0.4)]">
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
