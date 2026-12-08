import type { Metadata } from "next";
import Link from "next/link";
import { adminSignOutLab } from "@/app/actions/admin-auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { LabExperience } from "@/components/lab/LabExperience";
import { siteContent } from "@/content/site";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { parsePanelParam } from "@/lib/scenes";

export const metadata: Metadata = {
  title: siteContent.labStage.metadataTitle,
  description: siteContent.labStage.metadataDescription,
  robots: { index: false, follow: false },
};

export default async function LabPage({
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] sm:text-[12px]">
                {siteContent.labStage.bannerLabel}
              </p>
              <p className="hidden text-[13px] text-[var(--color-muted)] sm:block">
                {siteContent.labStage.bannerText}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin-login"
                className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-text)]"
              >
                {siteContent.labStage.backToAdminLabel}
              </Link>
              <form action={adminSignOutLab}>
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

        <LabExperience initialPanel={initialPanel} />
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
        redirectTo="/lab"
      />
    </section>
  );
}
