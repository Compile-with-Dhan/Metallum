import type { Metadata } from "next";
import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { HomeExperience } from "@/components/home/HomeExperience";
import { siteContent } from "@/content/site";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { parsePanelParam } from "@/lib/scenes";

export const metadata: Metadata = {
  title: siteContent.adminLogin.title,
  description: siteContent.adminLogin.description,
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ panel?: string | string[] }>;
}) {
  const isAdmin = await isAdminAuthenticated();
  const { panel } = await searchParams;
  const initialPanel = parsePanelParam(panel);

  if (isAdmin) {
    return (
      <div className="relative w-full">
        <aside className="relative z-40 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] lg:pl-[236px] lg:pr-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5">
            <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                {siteContent.adminLogin.signedInHeading}
              </p>
              <p className="hud-wrap-anywhere text-[13px] text-[var(--color-muted)]">
                {siteContent.adminLogin.signedInText}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
              >
                {siteContent.adminLogin.goHomeLabel}
              </Link>
              <form action={adminSignOut}>
                <button
                  type="submit"
                  className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
                >
                  {siteContent.labels.adminSignOut}
                </button>
              </form>
            </div>
          </div>
        </aside>

        <HomeExperience initialPanel={initialPanel} />
      </div>
    );
  }

  return (
    <section className="card-3d w-full min-w-0 max-w-[560px] space-y-6 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
      <div className="space-y-2">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)]">
          {siteContent.adminLogin.title}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {siteContent.adminLogin.description}
        </p>
      </div>

      <AdminLoginForm
        idLabel={siteContent.adminLogin.idLabel}
        passwordLabel={siteContent.adminLogin.passwordLabel}
        showPasswordLabel={siteContent.adminLogin.showPasswordLabel}
        hidePasswordLabel={siteContent.adminLogin.hidePasswordLabel}
        submitLabel={siteContent.adminLogin.submitLabel}
        submittingLabel={siteContent.adminLogin.submittingLabel}
      />
    </section>
  );
}
