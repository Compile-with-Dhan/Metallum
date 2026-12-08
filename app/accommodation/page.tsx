import type { Metadata } from "next";
import Link from "next/link";
import { AccommodationForm } from "@/components/AccommodationForm";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { siteContent } from "@/content/site";
import { getAccommodationConfig } from "@/lib/site-content";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: siteContent.accommodation.heading,
  description: siteContent.accommodation.intro,
};

type RequestStatus = "pending" | "approved" | "rejected";

function formatStatusLabel(status: string): string {
  if (status === "approved") return siteContent.profile.statusLabels.approved;
  if (status === "rejected") return siteContent.profile.statusLabels.rejected;
  return siteContent.profile.statusLabels.pending;
}

export default async function AccommodationPage() {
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
      <header className="card-3d space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {liveAccommodation.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {liveAccommodation.intro}
        </p>
      </header>

      <section className="card-3d divide-y divide-[var(--color-border)] rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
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

      <section className="card-3d space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5">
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
