import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { siteContent } from "@/content/site";
import { getSiteMode } from "@/lib/admin-auth";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { AuthControls } from "./AuthControls";
import { DesktopNav } from "./DesktopNav";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const siteMode = getSiteMode();
  const isAdmin = await isAdminAuthenticated();
  const showFullNav = siteMode === "live" || isAdmin;
  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = showFullNav ? await getAuthenticatedUser() : null;

  return (
    <header className="relative border-t-[3px] border-t-[var(--color-accent)] border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[20px] font-semibold tracking-tight text-[var(--color-text)]"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[var(--color-accent)]"
            />
            <span>{siteContent.eventName}</span>
          </Link>
          {isAdmin ? (
            <span className="rounded-[6px] border border-[var(--color-border)] px-2 py-0.5 text-[14px] text-[var(--color-accent)]">
              {siteContent.labels.adminPreviewBadge}
            </span>
          ) : null}
        </div>

        {showFullNav ? <DesktopNav navItems={siteContent.navItems} /> : null}

        <div className="flex items-center gap-2">
          <ThemeToggle
            lightLabel={siteContent.labels.toggleLightMode}
            darkLabel={siteContent.labels.toggleDarkMode}
          />

          <div className="hidden items-center gap-2 md:flex">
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
                  className="btn-3d-secondary min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
                >
                  {siteContent.labels.adminSignOut}
                </button>
              </form>
            ) : (
              <Link
                href="/admin-login"
                className="btn-3d-secondary inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
              >
                {siteContent.labels.adminLogin}
              </Link>
            )}
          </div>

          <MobileNav
            navItems={siteContent.navItems}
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
    </header>
  );
}
