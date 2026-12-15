import type { Metadata } from "next";
import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AdminAccessManager } from "@/components/admin/AdminAccessManager";
import { AdminControlClient } from "@/components/admin/AdminControlClient";
import { AdminEventsManager } from "@/components/admin/AdminEventsManager";
import { AdminSiteSectionsManager } from "@/components/admin/AdminSiteSectionsManager";
import { adminContent } from "@/content/admin";
import { requireAdminSession } from "@/lib/admin-session";
import { getAllEventsForAdmin } from "@/lib/events";
import { getSiteSectionsForAdmin } from "@/lib/site-content";
import {
  loadAdminAccessForOwner,
  loadAdminDashboardData,
} from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: adminContent.adminControl.metadataTitle,
  description: adminContent.adminControl.metadataDescription,
  robots: { index: false, follow: false },
};

function formatTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toISOString().replace("T", " ").slice(0, 19);
}

export default async function AdminPage() {
  const session = await requireAdminSession();
  const canManageEvents =
    session.role === "owner" || session.role === "admin";
  const [data, eventsResult, sectionsResult, accessResult] = await Promise.all([
    loadAdminDashboardData(session),
    canManageEvents
      ? getAllEventsForAdmin(session)
      : Promise.resolve({ tableReady: false, tableCode: null, events: [] }),
    canManageEvents ? getSiteSectionsForAdmin(session) : Promise.resolve(null),
    session.role === "owner"
      ? loadAdminAccessForOwner(session)
      : Promise.resolve(null),
  ]);

  const statCards = [
    {
      label: adminContent.adminControl.metrics.profilesLabel,
      value: data.serviceConfigured ? String(data.metrics.profilesCount) : "TBA",
    },
    {
      label: adminContent.adminControl.metrics.registrationsLabel,
      value: data.serviceConfigured
        ? String(data.metrics.registrationsCount)
        : "TBA",
    },
    {
      label: adminContent.adminControl.metrics.accommodationLabel,
      value: data.serviceConfigured
        ? String(data.metrics.accommodationCount)
        : "TBA",
    },
    {
      label: adminContent.adminControl.metrics.pendingAccommodationLabel,
      value: data.serviceConfigured
        ? String(data.metrics.pendingAccommodationCount)
        : "TBA",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-8">
      <header className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {adminContent.adminControl.bannerCode}
            </p>
            <span className="hud-wrap-anywhere rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text)]">
              {data.adminEmail}
            </span>
            <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]">
              {adminContent.adminControl.accessManager.accessLevelPrefix}:{" "}
              {data.adminRole.toUpperCase()}
            </span>
          </div>
          <h1 className="font-display text-[32px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[40px]">
            {adminContent.adminControl.title}
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            {adminContent.adminControl.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
          >
            {adminContent.adminControl.liveSiteLabel}
          </Link>
          <Link
            href="/lab"
            className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
          >
            {adminContent.adminControl.labSandboxLabel}
          </Link>
          <form action={adminSignOut}>
            <button
              type="submit"
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
            >
              {adminContent.adminSignOut}
            </button>
          </form>
        </div>
      </header>

      {!data.serviceConfigured ? (
        <aside
          role="status"
          className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-4 py-3 font-mono text-[13px] font-semibold text-[var(--color-accent)]"
        >
          {adminContent.adminControl.serviceKeyMissingNotice}
        </aside>
      ) : null}

      <section
        aria-label="Admin metrics"
        className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4"
      >
        {statCards.map((card) => (
          <div
            key={card.label}
            className="hud-card-clip bg-[var(--color-border)] p-[1px]"
          >
            <div className="hud-card-clip space-y-2 bg-[var(--color-surface)] p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                {card.label}
              </p>
              <p className="font-mono text-[28px] font-semibold leading-none tabular-nums text-[var(--color-text)]">
                {card.value}
              </p>
            </div>
          </div>
        ))}
      </section>

      {accessResult ? (
        <AdminAccessManager
          serviceConfigured={data.serviceConfigured}
          tableReady={accessResult.tableReady}
          tableCode={accessResult.tableCode}
          ownerEmails={accessResult.ownerEmails}
          entries={accessResult.entries}
        />
      ) : null}

      {canManageEvents ? (
        <AdminEventsManager
          serviceConfigured={data.serviceConfigured}
          tableReady={eventsResult.tableReady}
          tableCode={eventsResult.tableCode}
          events={eventsResult.events}
        />
      ) : null}

      {canManageEvents && sectionsResult ? (
        <AdminSiteSectionsManager
          serviceConfigured={data.serviceConfigured}
          initialData={sectionsResult}
        />
      ) : null}

      <AdminControlClient
        serviceConfigured={data.serviceConfigured}
        canManageEntries={canManageEvents}
        eventCounts={data.eventCounts}
        registrations={data.registrations}
        accommodations={data.accommodations}
      />

      {data.serviceConfigured ? (
        <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {adminContent.adminControl.auditHeading}
          </h2>

          {data.auditLogs.length > 0 ? (
            <div className="w-full overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
              <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                    <th className="px-3 py-2.5">
                      {adminContent.adminControl.headers.adminEmail}
                    </th>
                    <th className="px-3 py-2.5">
                      {adminContent.adminControl.headers.auditAction}
                    </th>
                    <th className="px-3 py-2.5">
                      {adminContent.adminControl.headers.auditTarget}
                    </th>
                    <th className="px-3 py-2.5">
                      {adminContent.adminControl.headers.submitted}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.auditLogs.map((log) => (
                    <tr key={log.id} className="align-top">
                      <td className="hud-wrap-anywhere px-3 py-2.5 font-mono text-[12px] text-[var(--color-text)]">
                        {log.admin_email}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[12px] text-[var(--color-accent)]">
                        {log.action}
                      </td>
                      <td className="hud-wrap-anywhere px-3 py-2.5 font-mono text-[12px] text-[var(--color-muted)]">
                        {log.target ?? "-"}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[12px] tabular-nums text-[var(--color-muted)]">
                        {formatTimestamp(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
              {adminContent.adminControl.noAuditLogs}
            </p>
          )}
        </section>
      ) : null}

      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {adminContent.adminControl.healthHeading}
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {data.health.map((item) => {
            const statusText = !item.present
              ? adminContent.adminControl.missingLabel
              : item.note === "weak-secret"
                ? adminContent.adminControl.weakSecretLabel
                : adminContent.adminControl.okLabel;
            const isHealthy = item.present && item.note !== "weak-secret";

            return (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px]"
              >
                <span className="hud-wrap-anywhere text-[var(--color-text)]">
                  {item.key}
                </span>
                <span
                  className={
                    isHealthy
                      ? "font-semibold text-[var(--color-text)]"
                      : "font-semibold text-[var(--color-accent)]"
                  }
                >
                  {statusText}
                </span>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2">
            <span className="text-[var(--color-text)]">
              {adminContent.adminControl.supabaseHostLabel}
            </span>
            <span className="hud-wrap-anywhere font-semibold text-[var(--color-text)]">
              {data.supabaseHost ?? adminContent.adminControl.missingLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2">
            <span className="text-[var(--color-text)]">
              {adminContent.adminControl.dbStatusLabel}
            </span>
            <span
              className={
                data.dbConnected
                  ? "font-semibold text-[var(--color-text)]"
                  : "font-semibold text-[var(--color-accent)]"
              }
            >
              {data.dbConnected
                ? `${adminContent.adminControl.connectedLabel} (${data.dbLatencyMs ?? 0} ms)`
                : `${adminContent.adminControl.unreachableLabel}${
                    data.dbDiagnostic ? ` (${data.dbDiagnostic})` : ""
                  }`}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2">
            <span className="text-[var(--color-text)]">
              {adminContent.adminControl.eventsTableStatusLabel}
            </span>
            <span
              className={
                data.eventsTableReady
                  ? "font-semibold text-[var(--color-text)]"
                  : "font-semibold text-[var(--color-accent)]"
              }
            >
              {data.eventsTableReady
                ? `${adminContent.adminControl.readyLabel} (${data.eventsRowCount ?? 0} ${adminContent.adminControl.eventsReadySuffix})`
                : data.eventsTableDiagnostic ??
                  adminContent.adminControl.eventsMissingLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2">
            <span className="text-[var(--color-text)]">
              {adminContent.adminControl.siteSectionsTableStatusLabel}
            </span>
            <span
              className={
                data.siteSectionsTableReady
                  ? "font-semibold text-[var(--color-text)]"
                  : "font-semibold text-[var(--color-accent)]"
              }
            >
              {data.siteSectionsTableReady
                ? adminContent.adminControl.readyLabel
                : `${adminContent.adminControl.missingTableLabel}${
                    data.siteSectionsTableCode
                      ? ` (${data.siteSectionsTableCode})`
                      : ""
                  }`}
            </span>
          </div>

          {accessResult ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2">
              <span className="text-[var(--color-text)]">
                {adminContent.adminControl.adminAccessTableStatusLabel}
              </span>
              <span
                className={
                  accessResult.tableReady
                    ? "font-semibold text-[var(--color-text)]"
                    : "font-semibold text-[var(--color-accent)]"
                }
              >
                {accessResult.tableReady
                  ? adminContent.adminControl.readyLabel
                  : `${adminContent.adminControl.missingTableLabel}${
                      accessResult.tableCode
                        ? ` (${accessResult.tableCode})`
                        : ""
                    }`}
              </span>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
