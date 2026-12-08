import Link from "next/link";
import { siteContent } from "@/content/site";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { AuthControls } from "./AuthControls";
import { DesktopNav } from "./DesktopNav";
import { MetallumLogo } from "./MetallumLogo";
import { MobileNav } from "./MobileNav";
import { ThemeToggleControl } from "./ThemeToggleControl";
import { TopBarShell } from "./TopBarShell";

export async function Header() {
  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = supabaseConfigured ? await getAuthenticatedUser() : null;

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
          <div className="hidden items-center gap-2 lg:flex">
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
          />
        </div>
      </div>
    </TopBarShell>
  );
}
