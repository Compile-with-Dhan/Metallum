import type { Metadata } from "next";
import Link from "next/link";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { eventsContent, getEventBySlug } from "@/content/events";
import { siteContent } from "@/content/site";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: siteContent.profile.heading,
  description: siteContent.profile.signInText,
  robots: { index: false, follow: false },
};

interface ProfileRegistrationRow {
  id: string;
  event_slug: string;
  college: string;
  created_at: string;
  in_game_name?: string | null;
  in_game_id?: string | null;
}

function formatStatus(status: string): string {
  if (status === "approved") return siteContent.profile.statusLabels.approved;
  if (status === "rejected") return siteContent.profile.statusLabels.rejected;
  return siteContent.profile.statusLabels.pending;
}

export default async function ProfilePage() {
  const supabaseConfigured = getSupabaseConfig() !== null;
  const supabase = supabaseConfigured ? await createClient() : null;
  const authUser = supabase ? await getAuthenticatedUser() : null;

  if (!supabaseConfigured || !supabase || !authUser) {
    return (
      <section className="card-3d w-full min-w-0 max-w-[560px] space-y-4 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.profile.signInHeading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {supabaseConfigured
            ? siteContent.profile.signInText
            : siteContent.profile.unavailableText}
        </p>
        {supabaseConfigured ? (
          <GoogleSignInButton label={siteContent.labels.signIn} />
        ) : null}
      </section>
    );
  }

  const [{ data: profile }, regFullRes, { data: accommodation }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", authUser.id)
        .maybeSingle(),
      supabase
        .from("registrations")
        .select("id, event_slug, college, created_at, in_game_name, in_game_id")
        .eq("user_id", authUser.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("accommodation_requests")
        .select("check_in, check_out, status")
        .eq("user_id", authUser.id)
        .maybeSingle(),
    ]);

  let registrations: ProfileRegistrationRow[] | null = regFullRes.data;
  if (regFullRes.error) {
    const fallbackRes = await supabase
      .from("registrations")
      .select("id, event_slug, college, created_at")
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false });
    registrations = fallbackRes.data;
  }

  const displayName =
    typeof profile?.full_name === "string" && profile.full_name.trim()
      ? profile.full_name
      : "TBA";
  const displayEmail =
    typeof profile?.email === "string" && profile.email.trim()
      ? profile.email
      : authUser.email ?? "TBA";

  return (
    <div className="w-full min-w-0 max-w-[780px] space-y-10 md:space-y-16">
      <header className="space-y-2">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {siteContent.profile.heading}
        </h1>
      </header>

      <section className="card-3d space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.profile.accountHeading}
        </h2>
        <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
          {siteContent.profile.nameLabel}:{" "}
          <span className="text-[var(--color-text)]">{displayName}</span>
        </p>
        <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
          {siteContent.profile.emailLabel}:{" "}
          <span className="text-[var(--color-text)]">{displayEmail}</span>
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.profile.registrationsHeading}
        </h2>

        {registrations && registrations.length > 0 ? (
          <ul className="space-y-3">
            {registrations.map((reg) => {
              const eventInfo = getEventBySlug(reg.event_slug);
              return (
                <li
                  key={reg.id}
                  className="card-3d flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                >
                  <div className="min-w-0">
                    <p className="hud-wrap-anywhere text-[16px] font-semibold text-[var(--color-text)]">
                      {eventInfo ? eventInfo.name : reg.event_slug}
                    </p>
                    <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
                      {reg.college}
                    </p>
                    {reg.in_game_name && reg.in_game_id ? (
                      <p className="hud-wrap-anywhere text-[14px] text-[var(--color-muted)]">
                        {reg.in_game_name} · {reg.in_game_id}
                      </p>
                    ) : null}
                  </div>
                  {eventInfo ? (
                    <Link
                      href={`/events/${eventInfo.slug}`}
                      className="text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
                    >
                      {eventsContent.cardLinkLabel}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.profile.noRegistrations}
            </p>
            <Link
              href="/events"
              className="inline-block text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {siteContent.profile.browseEventsLabel}
            </Link>
          </div>
        )}
      </section>

      <section className="space-y-4 border-t border-[var(--color-border)] pt-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {siteContent.profile.accommodationHeading}
        </h2>

        {accommodation ? (
          <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.accommodation.datesLabel}:{" "}
              <span className="text-[var(--color-text)]">
                {String(accommodation.check_in)} to{" "}
                {String(accommodation.check_out)}
              </span>
            </p>
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.accommodation.statusLabel}:{" "}
              <span className="font-semibold text-[var(--color-accent)]">
                {formatStatus(String(accommodation.status))}
              </span>
            </p>
          </div>
        ) : (
          <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <p className="text-[14px] text-[var(--color-muted)]">
              {siteContent.profile.noAccommodation}
            </p>
            <Link
              href="/accommodation"
              className="inline-block text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {siteContent.profile.requestAccommodationLabel}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
