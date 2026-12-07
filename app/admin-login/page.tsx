import type { Metadata } from "next";
import Link from "next/link";
import { adminSignOut } from "@/app/actions/admin-auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { siteContent } from "@/content/site";
import { isAdminAuthenticated } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: siteContent.adminLogin.title,
  description: siteContent.adminLogin.description,
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const isAdmin = await isAdminAuthenticated();

  if (isAdmin) {
    return (
      <section className="card-3d max-w-[560px] space-y-6 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
        <div className="space-y-2">
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)]">
            {siteContent.adminLogin.signedInHeading}
          </h1>
          <p className="text-[16px] text-[var(--color-muted)]">
            {siteContent.adminLogin.signedInText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="btn-3d-primary inline-flex min-h-11 items-center rounded-[6px] bg-[var(--color-accent)] px-4 py-2 text-[14px] font-semibold text-[var(--color-accent-text)]"
          >
            {siteContent.adminLogin.goHomeLabel}
          </Link>
          <form action={adminSignOut}>
            <button
              type="submit"
              className="btn-3d-secondary min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-semibold text-[var(--color-text)]"
            >
              {siteContent.labels.adminSignOut}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="card-3d max-w-[560px] space-y-6 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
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
