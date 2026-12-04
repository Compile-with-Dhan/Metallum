import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { siteContent } from "@/content/site";
import { getSiteMode } from "@/lib/admin-auth";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { AuthControls } from "./AuthControls";
import { MobileNav } from "./MobileNav";

export async function Header() {
  const siteMode = getSiteMode();
  const isAdmin = await isAdminAuthenticated();
  const showFullNav = siteMode === "live" || isAdmin;
  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = showFullNav ? await getAuthenticatedUser() : null;

  return (
    <header className="relative border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-[20px] font-semibold tracking-tight text-[var(--color-text)]"
          >
            {siteContent.eventName}
          </Link>
          {isAdmin ? (
            <span className="rounded-[6px] border border-[var(--color-border)] px-2 py-0.5 text-[14px] text-[var(--color-accent)]">
              {siteContent.labels.adminPreviewBadge}
            </span>
          ) : null}
        </div>

        {showFullNav ? (
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {siteContent.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[14px] font-normal text-[var(--color-muted)] hover:text-[var(--color-text)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="hidden items-center gap-2 md:flex">
          {showFullNav ? (
            <AuthControls
              userEmail={authUser?.email ?? (authUser ? siteContent.labels.profile : null)}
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
                className="rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
              >
                {siteContent.labels.adminSignOut}
              </button>
            </form>
          ) : (
            <Link
              href="/admin-login"
              className="rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
            >
              {siteContent.labels.adminLogin}
            </Link>
          )}
        </div>

        <MobileNav
          navItems={siteContent.navItems}
          showFullNav={showFullNav}
          isAdmin={isAdmin}
          userEmail={authUser?.email ?? (authUser ? siteContent.labels.profile : null)}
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
    </header>
  );
}
