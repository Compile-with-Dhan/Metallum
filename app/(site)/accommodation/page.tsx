import type { Metadata } from "next";
import Link from "next/link";
import { AccommodationForm } from "@/components/AccommodationForm";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { ACCOMMODATION_COMING_SOON, siteContent } from "@/content/site";
import { getAccommodationConfig } from "@/lib/site-content";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: siteContent.accommodation.heading,
  description: ACCOMMODATION_COMING_SOON
    ? siteContent.accommodation.comingSoonText
    : siteContent.accommodation.intro,
};

type RequestStatus = "pending" | "approved" | "rejected";

function formatStatusLabel(status: string): string {
  if (status === "approved") return siteContent.profile.statusLabels.approved;
  if (status === "rejected") return siteContent.profile.statusLabels.rejected;
  return siteContent.profile.statusLabels.pending;
}

export default async function AccommodationPage() {
  if (ACCOMMODATION_COMING_SOON) {
    return (
      <div className="w-full min-w-0 max-w-[780px] space-y-10 md:space-y-14">
        <header className="glass-panel space-y-4 rounded-3xl p-6 sm:p-8">
          <span className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-accent)]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
            {siteContent.accommodation.comingSoonBadge}
          </span>
          <h1 className="editorial-heading break-words text-[clamp(1.72rem,5.5vw,3.75rem)]">
            {siteContent.accommodation.heading}
            <span className="text-[var(--color-accent)]">.</span>
          </h1>
          <span aria-hidden="true" className="editorial-bar block" />
          <p className="text-[16px] text-[var(--color-muted)]">
            {siteContent.accommodation.comingSoonText}
          </p>
        </header>

        <section className="glass-panel space-y-5 rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
            {siteContent.accommodation.comingSoonHeading}
          </h2>
          <p className="text-[15px] text-[var(--color-muted)]">
            {siteContent.accommodation.formPlaceholderText}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/events"
              className="glass-pill-solid inline-flex min-h-11 items-center px-5 py-2 text-[12px] font-bold uppercase tracking-[0.12em]"
            >
              {siteContent.home.viewAllEventsLabel}
            </Link>
            <Link
              href="/"
              className="btn-3d-secondary inline-flex min-h-11 items-center rounded-full px-5 py-2 text-[12px] font-bold uppercase tracking-[0.12em]"
            >
              {siteContent.errors.backHomeLabel}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const supabaseConfigured = getSupabaseConfig() !== null;
  const [liveAccommodation, supabase] = await Promise.all([
    getAccommodationConfig(),
    supabaseConfigured ? createClient() : Promise.resolve(null),
  ]);
  const authUser = supabase ? await getAuthenticatedUser() : null;

  let existingRequest: {
    check_in: string;
    check_out: string;
    status: RequestStatus;
  } | null = null;

  if (supabase && authUser) {
    const { data } = await supabase
      .from("accommodation_requests")
      .select("check_in, check_out, status")
      .eq("user_id", authUser.id)
      .maybeSingle();

    if (data) {
      existingRequest = {
        check_in: String(data.check_in),
        check_out: String(data.check_out),
        status: data.status as RequestStatus,
      };
    }
  }

  return (
    <div className="w-full min-w-0 max-w-[780px] space-y-10 md:space-y-16">
      <header className="glass-panel space-y-3 rounded-3xl p-6 sm:p-8">
        <p className="editorial-eyebrow">Campus Stay</p>
        <h1 className="editorial-heading break-words text-[clamp(1.72rem,5.5vw,3.75rem)]">
          {liveAccommodation.heading}
          <span className="text-[var(--color-accent)]">.</span>
        </h1>
        <span aria-hidden="true" className="editorial-bar block" />
        <p className="text-[16px] text-[var(--color-muted)]">
          {liveAccommodation.intro}
        </p>
      </header>

      <section className="glass-panel divide-y divide-[var(--color-border)] rounded-3xl">
        {liveAccommodation.details.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between sm:gap-4"
          >
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {row.label}
            </p>
            <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)] sm:text-right">
              {row.value}
            </p>
          </div>
        ))}
      </section>

      <section className="glass-panel space-y-4 rounded-3xl p-5 sm:p-7">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {liveAccommodation.formPlaceholderHeading}
        </h2>

        {!supabaseConfigured ? (
          <p className="text-[14px] text-[var(--color-muted)]">
            {liveAccommodation.formPlaceholderText}
          </p>
        ) : !authUser ? (
          <div className="space-y-3">
            <p className="text-[14px] text-[var(--color-muted)]">
              {liveAccommodation.signInPrompt}
            </p>
            <GoogleSignInButton label={siteContent.labels.signIn} />
          </div>
        ) : existingRequest ? (
          <div className="space-y-2">
            <p className="text-[16px] font-semibold text-[var(--color-text)]">
              {siteContent.accommodation.existingHeading}
            </p>
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.accommodation.datesLabel}: {existingRequest.check_in} to{" "}
              {existingRequest.check_out}
            </p>
            <p className="text-[14px] text-[var(--color-text)]">
              {siteContent.accommodation.statusLabel}:{" "}
              <span className="font-semibold text-[var(--color-accent)]">
                {formatStatusLabel(existingRequest.status)}
              </span>
            </p>
            <Link
              href="/profile"
              className="inline-block pt-1 text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {siteContent.accommodation.viewProfileLabel}
            </Link>
          </div>
        ) : (
          <AccommodationForm
            phoneLabel={siteContent.accommodation.phoneLabel}
            collegeLabel={siteContent.accommodation.collegeLabel}
            checkInLabel={siteContent.accommodation.checkInLabel}
            checkOutLabel={siteContent.accommodation.checkOutLabel}
            submitLabel={siteContent.accommodation.submitLabel}
            submittingLabel={siteContent.accommodation.submittingLabel}
          />
        )}
      </section>
    </div>
  );
}
