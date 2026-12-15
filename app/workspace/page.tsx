import type { Metadata } from "next";
import Link from "next/link";
import { AuthControls } from "@/components/AuthControls";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { NetworkStatusBanner } from "@/components/workspace/NetworkStatusBanner";
import { NotificationBell } from "@/components/workspace/NotificationBell";
import { WorkspaceHeartbeat } from "@/components/workspace/WorkspaceHeartbeat";
import {
  WorkspaceTabsShell,
  type WorkspaceTabId,
} from "@/components/workspace/WorkspaceTabsShell";
import { siteContent } from "@/content/site";
import { workspaceContent } from "@/content/workspace";
import { resolveTeamAccess } from "@/lib/admin-auth";
import type { ResolvedWorkspaceSession } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { loadWorkspaceData } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: workspaceContent.metadataTitle,
  description: workspaceContent.metadataDescription,
  robots: { index: false, follow: false },
};

function parseWorkspaceTab(raw: string | string[] | undefined): WorkspaceTabId {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "tasks" || value === "reviews" || value === "presence") {
    return value;
  }
  return "work";
}

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = supabaseConfigured ? await getAuthenticatedUser() : null;

  if (!supabaseConfigured || !authUser) {
    return (
      <section className="card-3d mx-auto w-full min-w-0 max-w-[560px] space-y-6 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="space-y-2">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
            {workspaceContent.bannerCode}
          </p>
          <h1 className="font-display text-[32px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[38px]">
            {workspaceContent.authGate.signInHeading}
          </h1>
          <p className="text-[15px] text-[var(--color-muted)]">
            {supabaseConfigured
              ? workspaceContent.authGate.signInText
              : siteContent.auth.notConfigured}
          </p>
        </div>

        {supabaseConfigured ? (
          <GoogleSignInButton
            label={workspaceContent.authGate.signInButtonLabel}
            nextPath="/workspace"
          />
        ) : null}
      </section>
    );
  }

  const teamAccess = await resolveTeamAccess(
    authUser.email,
    authUser.emailVerified
  );

  if (!teamAccess.allowed || !teamAccess.role || !authUser.email) {
    return (
      <section className="card-3d mx-auto w-full min-w-0 max-w-[560px] space-y-5 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="space-y-2">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
            {workspaceContent.bannerCode}
          </p>
          <h1 className="font-display text-[32px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[38px]">
            {workspaceContent.authGate.accessDeniedHeading}
          </h1>
          <p className="text-[15px] text-[var(--color-muted)]">
            {workspaceContent.authGate.accessDeniedText}
          </p>
        </div>

        <AuthControls
          userEmail={authUser.email ?? siteContent.labels.profile}
          isConfigured={supabaseConfigured}
          signInLabel={siteContent.labels.signIn}
          signOutLabel={workspaceContent.authGate.switchAccountLabel}
          profileLabel={siteContent.labels.profile}
          unavailableLabel={siteContent.auth.notConfigured}
          hideProfileLink
        />
      </section>
    );
  }

  const workspaceSession: ResolvedWorkspaceSession = {
    email: authUser.email.toLowerCase(),
    sub: authUser.id,
    fullName: authUser.fullName,
    role: teamAccess.role,
    isEnvOwner: teamAccess.isEnvOwner,
    departmentSlugs: teamAccess.departmentSlugs,
    eventSlugs: teamAccess.eventSlugs,
  };

  const [resolvedParams, data] = await Promise.all([
    searchParams,
    loadWorkspaceData(workspaceSession),
  ]);

  const initialTab = parseWorkspaceTab(resolvedParams.tab);
  const canOpenAdmin =
    workspaceSession.role === "senior_admin" ||
    workspaceSession.role === "admin";
  const isCoordinator = workspaceSession.role !== "team_member";

  return (
    <div className="w-full min-w-0 space-y-6">
      <WorkspaceHeartbeat />
      <NetworkStatusBanner />

      <header className="flex flex-col justify-between gap-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {workspaceContent.bannerCode}
            </p>
            <span className="hud-wrap-anywhere rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text)]">
              {workspaceSession.email}
            </span>
            <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]">
              {workspaceContent.roleLabels[workspaceSession.role]}
            </span>
          </div>
          <h1 className="font-display text-[32px] font-bold uppercase leading-[0.95] text-[var(--color-text)] sm:text-[40px]">
            {workspaceContent.title}
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            {workspaceContent.subtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-1 font-mono text-[11px] text-[var(--color-muted)]">
            <span>
              {workspaceContent.headerCounters.activeTasksLabel}:{" "}
              <strong className="tabular-nums text-[var(--color-text)]">
                {data.assignedTasks.length}
              </strong>
            </span>
            {isCoordinator ? (
              <span>
                {workspaceContent.headerCounters.pendingReviewsLabel}:{" "}
                <strong className="tabular-nums text-[var(--color-accent)]">
                  {data.pendingReviewCount}
                </strong>
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NotificationBell
            initialUnreadCount={data.notifications.unreadCount}
            initialItems={data.notifications.items}
            initialNowMs={Date.parse(data.serverNowIso)}
          />
          {canOpenAdmin ? (
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)]"
            >
              {workspaceContent.adminControlLabel}
            </Link>
          ) : null}
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
          >
            {workspaceContent.liveSiteLabel}
          </Link>
        </div>
      </header>

      {!data.tablesReady ? (
        <aside
          role="status"
          className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-4 py-3 font-mono text-[13px] font-semibold text-[var(--color-accent)]"
        >
          {data.tablesCode
            ? `${workspaceContent.setupBanner} (${data.tablesCode})`
            : workspaceContent.setupBanner}
        </aside>
      ) : null}

      <WorkspaceTabsShell initialTab={initialTab} data={data} />
    </div>
  );
}
