import Link from "next/link";
import { siteContent } from "@/content/site";
import { workspaceContent } from "@/content/workspace";
import { resolveTeamAccess } from "@/lib/admin-auth";
import { loadNotificationsForMember } from "@/lib/notifications";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { AuthControls } from "./AuthControls";
import { DesktopNav } from "./DesktopNav";
import { MetallumLogo } from "./MetallumLogo";
import { MobileNav } from "./MobileNav";
import { ThemeToggleControl } from "./ThemeToggleControl";
import { TopBarShell } from "./TopBarShell";
import { NotificationBell } from "./workspace/NotificationBell";

export async function Header() {
  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = supabaseConfigured ? await getAuthenticatedUser() : null;
  const workspaceAccess = authUser
    ? await resolveTeamAccess(authUser.email, authUser.emailVerified)
    : null;
  const showWorkspaceLink = Boolean(workspaceAccess?.allowed);
  const notificationsData =
    showWorkspaceLink && authUser?.email
      ? await loadNotificationsForMember(authUser.email, 25)
      : null;

  return (
    <TopBarShell>
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex min-w-0 items-center gap-2 font-display text-[22px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[24px]"
          >
            <MetallumLogo className="h-7 w-7 shrink-0" />
            <span className="truncate">{siteContent.eventName}</span>
          </Link>
        </div>

        <DesktopNav navItems={siteContent.navItems} />

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggleControl
            lightLabel={siteContent.labels.toggleLightMode}
            darkLabel={siteContent.labels.toggleDarkMode}
          />
          {notificationsData ? (
            <NotificationBell
              initialUnreadCount={notificationsData.unreadCount}
              initialItems={notificationsData.items}
              initialNowMs={Date.parse(notificationsData.serverNowIso)}
            />
          ) : null}
          <div className="hidden items-center gap-2 lg:flex">
            {showWorkspaceLink ? (
              <Link
                href="/workspace"
                className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] font-semibold text-[var(--color-accent)]"
              >
                {workspaceContent.navLinkLabel}
              </Link>
            ) : null}
            <AuthControls
              userEmail={
                authUser?.email ??
                (authUser ? siteContent.labels.profile : null)
              }
              isConfigured={supabaseConfigured}
              signInLabel={siteContent.labels.signIn}
              signOutLabel={siteContent.labels.signOut}
              profileLabel={siteContent.labels.profile}
              unavailableLabel={siteContent.auth.notConfigured}
            />
          </div>

          <MobileNav
            navItems={siteContent.navItems}
            userEmail={
              authUser?.email ?? (authUser ? siteContent.labels.profile : null)
            }
            supabaseConfigured={supabaseConfigured}
            signInLabel={siteContent.labels.signIn}
            signOutLabel={siteContent.labels.signOut}
            profileLabel={siteContent.labels.profile}
            authUnavailableLabel={siteContent.auth.notConfigured}
            openMenuLabel={siteContent.labels.openMenu}
            closeMenuLabel={siteContent.labels.closeMenu}
            workspaceHref={showWorkspaceLink ? "/workspace" : undefined}
            workspaceLabel={
              showWorkspaceLink ? workspaceContent.navLinkLabel : undefined
            }
          />
        </div>
      </div>
    </TopBarShell>
  );
}
