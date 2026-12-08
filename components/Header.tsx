import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { siteContent } from "@/content/site";
import { getSiteMode } from "@/lib/admin-auth";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { AuthControls } from "./AuthControls";
import { DesktopNav } from "./DesktopNav";
import { MetallumLogo } from "./MetallumLogo";
import { MobileNav } from "./MobileNav";
import { TopBarShell } from "./TopBarShell";

export async function Header() {
  const siteMode = getSiteMode();
  const isAdmin = await isAdminAuthenticated();
  const hasStageOnHome = siteMode === "live" || isAdmin;
  const showFullNav = hasStageOnHome;
  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = showFullNav ? await getAuthenticatedUser() : null;

  return (
    <TopBarShell hasStageOnHome={hasStageOnHome} isAdmin={isAdmin}>
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex min-w-0 items-center gap-2 font-display text-[22px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[24px]"
          >
            <MetallumLogo className="h-7 w-7 shrink-0" />
            <span className="truncate">{siteContent.eventName}</span>
          </Link>
          {isAdmin ? (
            <span className="hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[12px] text-[var(--color-accent)] sm:inline-flex">
              {siteContent.labels.adminPreviewBadge}
            </span>
          ) : null}
        </div>

        {showFullNav ? (
          <DesktopNav
            navItems={siteContent.navItems}
            hasStageOnHome={hasStageOnHome}
            isAdmin={isAdmin}
          />
        ) : null}

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {showFullNav ? (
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
            ) : null}

            {isAdmin ? (
              <form action={adminSignOut}>
                <button
                  type="submit"
                  className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
                >
                  {siteContent.labels.adminSignOut}
                </button>
              </form>
            ) : (
              <Link
                href="/admin-login"
                className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
              >
                {siteContent.labels.adminLogin}
              </Link>
            )}
          </div>

          <MobileNav
            navItems={siteContent.navItems}
            hasStageOnHome={hasStageOnHome}
            showFullNav={showFullNav}
            isAdmin={isAdmin}
            userEmail={
              authUser?.email ?? (authUser ? siteContent.labels.profile : null)
            }
            supabaseConfigured={supabaseConfigured}
            signInLabel={siteContent.labels.signIn}
            signOutLabel={siteContent.labels.signOut}
            profileLabel={siteContent.labels.profile}
            authUnavailableLabel={siteContent.auth.notConfigured}
            adminLoginLabel={siteContent.labels.adminLogin}
            adminSignOutLabel={siteContent.labels.adminSignOut}
            openMenuLabel={siteContent.labels.openMenu}
            closeMenuLabel={siteContent.labels.closeMenu}
            adminSignOutAction={adminSignOut}
          />
        </div>
      </div>
    </TopBarShell>
  );
}
