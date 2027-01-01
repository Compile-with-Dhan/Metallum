import Link from "next/link";
import { siteContent } from "@/content/site";
import { workspaceContent } from "@/content/workspace";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { DesktopNav } from "./DesktopNav";
import { HeaderUserControls } from "./HeaderUserControls";
import { MetallumLogo } from "./MetallumLogo";
import { ThemeToggleControl } from "./ThemeToggleControl";
import { TopBarShell } from "./TopBarShell";

export function Header() {
  const supabaseConfigured = getSupabaseConfig() !== null;

  return (
    <TopBarShell>
      <div className="flex h-14 items-center justify-between gap-2 px-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/"
            className="group inline-flex min-w-0 items-center gap-2.5 font-display text-[20px] font-black uppercase tracking-[-0.02em] text-[var(--color-text)] sm:text-[22px]"
          >
            <MetallumLogo className="h-7 w-7 shrink-0" />
            <span className="truncate">
              <span className="text-[var(--color-accent)]">
                {siteContent.eventName.slice(0, 1)}
              </span>
              <span className="transition-colors group-hover:text-[var(--color-accent)]">
                {siteContent.eventName.slice(1)}
              </span>
            </span>
          </Link>
        </div>

        <DesktopNav navItems={siteContent.navItems} />

        <div className="flex min-h-11 shrink-0 items-center gap-2">
          <ThemeToggleControl
            lightLabel={siteContent.labels.toggleLightMode}
            darkLabel={siteContent.labels.toggleDarkMode}
          />
          <HeaderUserControls
            navItems={siteContent.navItems}
            supabaseConfigured={supabaseConfigured}
            signInLabel={siteContent.labels.signIn}
            signOutLabel={siteContent.labels.signOut}
            profileLabel={siteContent.labels.profile}
            workspaceLabel={workspaceContent.navLinkLabel}
            authUnavailableLabel={siteContent.auth.notConfigured}
            openMenuLabel={siteContent.labels.openMenu}
            closeMenuLabel={siteContent.labels.closeMenu}
          />
        </div>
      </div>
    </TopBarShell>
  );
}
