import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { AuthControls } from "@/components/AuthControls";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { adminContent } from "@/content/admin";
import { siteContent } from "@/content/site";
import { resolveAdminAccess, sanitizeAdminNextPath } from "@/lib/admin-auth";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: adminContent.adminLogin.title,
  description: adminContent.adminLogin.description,
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const rawNext = Array.isArray(next) ? next[0] : next;
  const nextPath = sanitizeAdminNextPath(rawNext);

  const adminSession = await getAdminSession();
  if (adminSession) {
    redirect(nextPath);
  }

  const supabaseConfigured = getSupabaseConfig() !== null;
  const authUser = supabaseConfigured ? await getAuthenticatedUser() : null;
  const googleNext =
    nextPath === "/lab" ? "/admin-login?next=%2Flab" : "/admin-login";

  if (!supabaseConfigured || !authUser) {
    return (
      <section className="card-3d w-full min-w-0 max-w-[560px] space-y-6 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <div className="space-y-2">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
            {adminContent.adminControl.bannerCode}
          </p>
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)]">
            {adminContent.adminLogin.title}
          </h1>
          <p className="text-[16px] text-[var(--color-muted)]">
            {adminContent.adminLogin.description}
          </p>
        </div>

        <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
            {adminContent.adminLogin.googleStepHeading}
          </p>
          <p className="text-[14px] text-[var(--color-muted)]">
            {supabaseConfigured
              ? adminContent.adminLogin.googleStepText
              : siteContent.auth.notConfigured}
          </p>
          {supabaseConfigured ? (
            <GoogleSignInButton
              label={siteContent.labels.signIn}
              nextPath={googleNext}
            />
          ) : null}
        </div>
      </section>
    );
  }

  const access = await resolveAdminAccess(
    authUser.email,
    authUser.emailVerified
  );
  if (!access.allowed) {
    return (
      <section className="card-3d w-full min-w-0 max-w-[560px] space-y-5 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <div className="space-y-2">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
            {adminContent.adminControl.bannerCode}
          </p>
          <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)]">
            {adminContent.adminLogin.accessDeniedTitle}
          </h1>
          <p className="text-[15px] text-[var(--color-muted)]">
            {adminContent.adminLogin.accessDeniedText}
          </p>
        </div>

        <AuthControls
          userEmail={authUser.email ?? siteContent.labels.profile}
          isConfigured={supabaseConfigured}
          signInLabel={siteContent.labels.signIn}
          signOutLabel={adminContent.adminLogin.switchAccountLabel}
          profileLabel={siteContent.labels.profile}
          unavailableLabel={siteContent.auth.notConfigured}
          hideProfileLink
        />
      </section>
    );
  }

  return (
    <section className="card-3d w-full min-w-0 max-w-[560px] space-y-6 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
      <div className="space-y-2">
        <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
          {adminContent.adminControl.bannerCode}
        </p>
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)]">
          {adminContent.adminLogin.passcodeStepHeading}
        </h1>
        <p className="text-[15px] text-[var(--color-muted)]">
          {adminContent.adminLogin.passcodeStepText}
        </p>
        <p className="hud-wrap-anywhere font-mono text-[12px] text-[var(--color-muted)]">
          {adminContent.adminLogin.signedInEmailLabel}:{" "}
          <span className="text-[var(--color-text)]">{authUser.email}</span>
        </p>
      </div>

      <AdminLoginForm
        passcodeLabel={adminContent.adminLogin.passcodeLabel}
        showPasswordLabel={adminContent.adminLogin.showPasswordLabel}
        hidePasswordLabel={adminContent.adminLogin.hidePasswordLabel}
        submitLabel={adminContent.adminLogin.submitLabel}
        submittingLabel={adminContent.adminLogin.submittingLabel}
        redirectTo={nextPath}
      />

      <div className="border-t border-[var(--color-border)] pt-4">
        <AuthControls
          userEmail={authUser.email ?? siteContent.labels.profile}
          isConfigured={supabaseConfigured}
          signInLabel={siteContent.labels.signIn}
          signOutLabel={adminContent.adminLogin.switchAccountLabel}
          profileLabel={siteContent.labels.profile}
          unavailableLabel={siteContent.auth.notConfigured}
          hideProfileLink
        />
      </div>
    </section>
  );
}
