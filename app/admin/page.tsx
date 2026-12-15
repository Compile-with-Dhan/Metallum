import type { Metadata } from "next";
import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AdminAccessManager } from "@/components/admin/AdminAccessManager";
import { AdminControlClient } from "@/components/admin/AdminControlClient";
import { AdminDepartmentsManager } from "@/components/admin/AdminDepartmentsManager";
import { AdminEventsManager } from "@/components/admin/AdminEventsManager";
import { AdminSiteSectionsManager } from "@/components/admin/AdminSiteSectionsManager";
import { TestGmailRelayButton } from "@/components/admin/TestGmailRelayButton";
import { WorkspaceHeartbeat } from "@/components/workspace/WorkspaceHeartbeat";
import {
  AdminTabsShell,
  type AdminWorkspaceTabId,
} from "@/components/admin/AdminTabsShell";
import { adminContent } from "@/content/admin";
import { requireAdminSession } from "@/lib/admin-session";
import { getAllEventsForAdmin } from "@/lib/events";
import { getGmailRelayConfig } from "@/lib/notifications";
import { getSiteSectionsForAdmin } from "@/lib/site-content";
import {
  loadAdminAccessForAdmin,
  loadAdminDashboardData,
  loadWorkDepartmentsForAdmin,
} from "@/lib/supabase/admin";
import { touchMemberLastSeen } from "@/lib/workspace";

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

function parseTabParam(raw: string | string[] | undefined): AdminWorkspaceTabId {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (
    value === "events" ||
    value === "registrations" ||
    value === "team" ||
    value === "health"
  ) {
    return value;
  }
  return "overview";
}

function getAdminRoleBadgeLabel(role: "senior_admin" | "admin"): string {
  return role === "senior_admin"
    ? adminContent.adminControl.accessManager.seniorAdminShortLabel
    : adminContent.adminControl.accessManager.adminShortLabel;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const session = await requireAdminSession();
  await touchMemberLastSeen(session.sub, session.email);

  const [
    resolvedParams,
    data,
    eventsResult,
    sectionsResult,
    accessResult,
    departmentsResult,
  ] = await Promise.all([
    searchParams,
    loadAdminDashboardData(session),
    getAllEventsForAdmin(session),
    getSiteSectionsForAdmin(session),
    loadAdminAccessForAdmin(session),
    loadWorkDepartmentsForAdmin(session),
  ]);

  const initialTab = parseTabParam(resolvedParams.tab);
  const gmailRelayConfigured = getGmailRelayConfig() !== null;
  const canTestGmailRelay = session.isEnvOwner || session.role === "senior_admin";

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

  const overviewPanel = (
    <div className="space-y-6">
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

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            {adminContent.adminControl.dbStatusLabel}
          </p>
          <p className="mt-1.5 font-mono text-[14px] font-semibold text-[var(--color-text)]">
            {data.dbConnected
              ? `${adminContent.adminControl.connectedLabel} (${data.dbLatencyMs ?? 0} ms)`
              : adminContent.adminControl.unreachableLabel}
          </p>
        </div>

        <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            {adminContent.adminControl.departmentsManager.heading}
          </p>
          <p className="mt-1.5 font-mono text-[14px] font-semibold text-[var(--color-text)]">
            {departmentsResult.tableReady
              ? `${departmentsResult.departments.filter((d) => d.is_active).length} active / ${departmentsResult.departments.length} total`
              : adminContent.adminControl.missingTableLabel}
          </p>
        </div>

        <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            {adminContent.adminControl.accessManager.heading}
          </p>
          <p className="mt-1.5 font-mono text-[14px] font-semibold text-[var(--color-text)]">
            {accessResult.tableReady
              ? `${accessResult.seniorAdminEnvEmails.length} ENV · ${accessResult.entries.filter((e) => e.is_active).length} DB active`
              : adminContent.adminControl.missingTableLabel}
          </p>
        </div>

        <Link
          href="/workspace?tab=reviews"
          className="group rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] p-4 transition-colors duration-150 hover:bg-[var(--color-bg)]"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            {adminContent.adminControl.metrics.pendingWorkReviewsLabel}
          </p>
          <p className="mt-1.5 font-mono text-[16px] font-semibold tabular-nums text-[var(--color-text)]">
            {data.serviceConfigured
              ? String(data.metrics.pendingWorkReviewsCount)
              : "TBA"}
          </p>
          <p className="mt-1 font-mono text-[11px] font-semibold text-[var(--color-accent)]">
            {adminContent.adminControl.metrics.openReviewQueueLabel}
          </p>
        </Link>
      </section>

      {data.serviceConfigured ? (
        <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <div className="space-y-1">
            <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
              {adminContent.adminControl.auditHeading}
            </h2>
            <p className="text-[13px] text-[var(--color-muted)]">
              {adminContent.adminControl.overviewQuickNote}
            </p>
          </div>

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
    </div>
  );

  const eventsPanel = (
    <div className="space-y-6">
      <AdminEventsManager
        serviceConfigured={data.serviceConfigured}
        tableReady={eventsResult.tableReady}
        tableCode={eventsResult.tableCode}
        events={eventsResult.events}
      />
      <AdminSiteSectionsManager
        serviceConfigured={data.serviceConfigured}
        initialData={sectionsResult}
      />
    </div>
  );

  const registrationsPanel = (
    <AdminControlClient
      serviceConfigured={data.serviceConfigured}
      canManageEntries
      eventCounts={data.eventCounts}
      registrations={data.registrations}
      accommodations={data.accommodations}
    />
  );

  const teamPanel = (
    <div className="space-y-6">
      <AdminDepartmentsManager
        serviceConfigured={data.serviceConfigured}
        tableReady={departmentsResult.tableReady}
        tableCode={departmentsResult.tableCode}
        departments={departmentsResult.departments}
      />
      <AdminAccessManager
        serviceConfigured={data.serviceConfigured}
        tableReady={accessResult.tableReady}
        tableCode={accessResult.tableCode}
        currentAdminEmail={session.email}
        currentAdminRole={session.role}
        seniorAdminEnvEmails={accessResult.seniorAdminEnvEmails}
        entries={accessResult.entries}
        profiles={accessResult.profiles}
        departments={departmentsResult.departments}
        events={eventsResult.events}
      />
    </div>
  );

  const healthTableRows = [
    {
      label: adminContent.adminControl.eventsTableStatusLabel,
      ready: data.eventsTableReady,
      text: data.eventsTableReady
        ? `${adminContent.adminControl.readyLabel} (${data.eventsRowCount ?? 0} ${adminContent.adminControl.eventsReadySuffix})`
        : (data.eventsTableDiagnostic ??
          adminContent.adminControl.eventsMissingLabel),
    },
    {
      label: adminContent.adminControl.siteSectionsTableStatusLabel,
      ready: data.siteSectionsTableReady,
      text: data.siteSectionsTableReady
        ? adminContent.adminControl.readyLabel
        : `${adminContent.adminControl.missingTableLabel}${
            data.siteSectionsTableCode ? ` (${data.siteSectionsTableCode})` : ""
          }`,
    },
    {
      label: adminContent.adminControl.adminAccessTableStatusLabel,
      ready: accessResult.tableReady,
      text: accessResult.tableReady
        ? adminContent.adminControl.readyLabel
        : `${adminContent.adminControl.missingTableLabel}${
            accessResult.tableCode ? ` (${accessResult.tableCode})` : ""
          }`,
    },
    {
      label: adminContent.adminControl.workDepartmentsTableStatusLabel,
      ready: data.workDepartmentsReady,
      text: data.workDepartmentsReady
        ? adminContent.adminControl.readyLabel
        : `${adminContent.adminControl.missingTableLabel}${
            data.workDepartmentsCode ? ` (${data.workDepartmentsCode})` : ""
          }`,
    },
    {
      label: adminContent.adminControl.workTasksTableStatusLabel,
      ready: data.workTasksTableReady,
      text: data.workTasksTableReady
        ? adminContent.adminControl.readyLabel
        : adminContent.adminControl.missingTableLabel,
    },
    {
      label: adminContent.adminControl.workSessionsTableStatusLabel,
      ready: data.workSessionsTableReady,
      text: data.workSessionsTableReady
        ? adminContent.adminControl.readyLabel
        : adminContent.adminControl.missingTableLabel,
    },
    {
      label: adminContent.adminControl.workSubmissionsTableStatusLabel,
      ready: data.workSubmissionsTableReady,
      text: data.workSubmissionsTableReady
        ? adminContent.adminControl.readyLabel
        : adminContent.adminControl.missingTableLabel,
    },
    {
      label: adminContent.adminControl.notificationsTableStatusLabel,
      ready: data.notificationsTableReady,
      text: data.notificationsTableReady
        ? adminContent.adminControl.readyLabel
        : adminContent.adminControl.missingTableLabel,
    },
    {
      label: adminContent.adminControl.workProofsStorageStatusLabel,
      ready: data.workProofsBucketReady,
      text: data.workProofsBucketReady
        ? adminContent.adminControl.workProofsReadyLabel
        : (data.workProofsBucketDiagnostic ??
          adminContent.adminControl.missingTableLabel),
    },
  ];

  const healthPanel = (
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

        {healthTableRows.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2"
          >
            <span className="text-[var(--color-text)]">{row.label}</span>
            <span
              className={
                row.ready
                  ? "font-semibold text-[var(--color-text)]"
                  : "font-semibold text-[var(--color-accent)]"
              }
            >
              {row.text}
            </span>
          </div>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] sm:col-span-2">
          <div className="space-y-1">
            <p className="text-[var(--color-text)]">
              {adminContent.adminControl.gmailRelayStatusLabel}
            </p>
            <p
              className={
                gmailRelayConfigured
                  ? "font-semibold text-[var(--color-text)]"
                  : "font-semibold text-[var(--color-accent)]"
              }
            >
              {gmailRelayConfigured
                ? adminContent.adminControl.gmailRelayConfiguredLabel
                : adminContent.adminControl.gmailRelayNotConfiguredLabel}
            </p>
          </div>
          {canTestGmailRelay ? (
            <TestGmailRelayButton disabled={!gmailRelayConfigured} />
          ) : null}
        </div>
      </div>
    </section>
  );

  return (
    <div className="w-full min-w-0 space-y-6">
      <WorkspaceHeartbeat />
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
              {getAdminRoleBadgeLabel(data.adminRole)}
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
            href="/workspace"
            className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)]"
          >
            Team Workspace
          </Link>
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

      <AdminTabsShell
        initialTab={initialTab}
        overviewPanel={overviewPanel}
        eventsPanel={eventsPanel}
        registrationsPanel={registrationsPanel}
        teamPanel={teamPanel}
        healthPanel={healthPanel}
      />
    </div>
  );
}
