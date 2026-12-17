import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyEventLinkButton } from "@/components/CopyEventLinkButton";
import { EventRegistrationForm } from "@/components/EventRegistrationForm";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { eventsContent } from "@/content/events";
import { siteContent } from "@/content/site";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { getPublicEventBySlug } from "@/lib/events";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEventBySlug(slug);
  if (!event) {
    return { title: eventsContent.heading };
  }
  return {
    title: event.name,
    description: `${event.name} — ${siteContent.eventName}`,
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getPublicEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const supabaseConfigured = getSupabaseConfig() !== null;
  const supabase = supabaseConfigured ? await createClient() : null;
  const authUser = supabase ? await getAuthenticatedUser() : null;
  const isAdmin = await isAdminAuthenticated();

  const isRegistrationOpen = event.registrationOpen;
  let alreadyRegistered = false;

  if (supabase && authUser) {
    const { data: existingReg } = await supabase
      .from("event_registrations")
      .select("id")
      .eq("event_slug", slug)
      .eq("user_id", authUser.id)
      .maybeSingle();

    alreadyRegistered = Boolean(existingReg);
  }

  const metadataRows = [
    { label: eventsContent.detailLabels.dateTime, value: event.dateTime },
    { label: eventsContent.detailLabels.venue, value: event.venue },
    { label: eventsContent.detailLabels.teamSize, value: event.teamSize },
    { label: eventsContent.detailLabels.fee, value: event.fee },
    { label: eventsContent.detailLabels.prize, value: event.prize },
    { label: eventsContent.detailLabels.eligibility, value: event.eligibility },
    { label: eventsContent.detailLabels.coordinator, value: event.coordinator },
  ];

  return (
    <article className="w-full min-w-0 max-w-[780px] space-y-10 hud-wrap-anywhere">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/events"
          className="text-[14px] font-semibold text-[var(--color-muted)] underline-offset-4 hover:text-[var(--color-text)] hover:underline"
        >
          ← {eventsContent.backLinkLabel}
        </Link>
        <CopyEventLinkButton
          label={eventsContent.copyLinkLabel}
          copiedLabel={eventsContent.copiedLinkLabel}
        />
      </div>

      <header className="card-3d space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <p className="text-[14px] font-semibold text-[var(--color-accent)]">
          {event.category}
        </p>
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {event.name}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">{event.summary}</p>
      </header>

      <div
        className={
          event.imageFit === "contain"
            ? "relative mx-auto aspect-[3/4] w-full max-w-[420px] overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[#1C1917]"
            : "relative aspect-[16/9] w-full overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]"
        }
      >
        {event.image ? (
          <Image
            src={event.image}
            alt={event.imageAlt}
            fill
            sizes={
              event.imageFit === "contain"
                ? "(max-width: 780px) 100vw, 420px"
                : "(max-width: 1100px) 100vw, 1100px"
            }
            unoptimized={
              event.image.endsWith(".svg") || !event.image.startsWith("/")
            }
            priority
            className={
              event.imageFit === "contain" ? "object-contain" : "object-cover"
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center">
            <p className="font-display text-[32px] font-bold uppercase text-[var(--color-text)]">
              {event.name}
            </p>
          </div>
        )}
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        {metadataRows.map((row) => (
          <div
            key={row.label}
            className="card-3d rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              {row.label}
            </p>
            <p className="mt-1 text-[14px] text-[var(--color-muted)]">
              {row.value}
            </p>
          </div>
        ))}
      </section>

      <section className="card-3d space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {eventsContent.detailLabels.description}
        </h2>
        <p className="text-[16px] text-[var(--color-muted)]">
          {event.description}
        </p>
      </section>

      <section className="card-3d space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {eventsContent.detailLabels.rules}
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-[16px] text-[var(--color-muted)]">
          {event.rules.map((rule, index) => (
            <li key={`${index}-${rule}`}>{rule}</li>
          ))}
        </ul>
      </section>

      <section className="card-3d space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
          {eventsContent.detailLabels.registerHeading}
        </h2>

        {alreadyRegistered ? (
          <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] p-4">
            <p className="text-[16px] font-semibold text-[var(--color-text)]">
              {eventsContent.detailLabels.registerAlreadyDone}
            </p>
            <Link
              href="/profile"
              className="inline-block text-[14px] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {eventsContent.detailLabels.viewProfileLabel}
            </Link>
          </div>
        ) : !supabaseConfigured || !isRegistrationOpen ? (
          <div className="space-y-3">
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-[6px] border border-[var(--color-border)] px-4 py-2 text-[14px] font-semibold text-[var(--color-muted)]"
            >
              {eventsContent.detailLabels.registerClosed}
            </button>
            <p className="text-[14px] text-[var(--color-muted)]">
              {eventsContent.detailLabels.registerNote}
            </p>
            {isAdmin ? (
              <p className="text-[14px] text-[var(--color-accent)]">
                {eventsContent.detailLabels.registerAdminClosedHint}
              </p>
            ) : null}
          </div>
        ) : !authUser ? (
          <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] p-4">
            <p className="text-[14px] text-[var(--color-muted)]">
              {eventsContent.detailLabels.registerSignInPrompt}
            </p>
            <GoogleSignInButton label={siteContent.labels.signIn} />
          </div>
        ) : (
          <EventRegistrationForm
            eventSlug={event.slug}
            phoneLabel={eventsContent.detailLabels.phoneLabel}
            collegeLabel={eventsContent.detailLabels.collegeLabel}
            teamNameLabel={eventsContent.detailLabels.teamNameLabel}
            esportsFields={
              event.slug === "bgmi"
                ? {
                    nameLabel: eventsContent.detailLabels.inGameNameLabel,
                    idLabel: eventsContent.detailLabels.bgmiIdLabel,
                    idPlaceholder: eventsContent.detailLabels.bgmiIdPlaceholder,
                  }
                : event.slug === "valorant"
                  ? {
                      nameLabel: eventsContent.detailLabels.inGameNameLabel,
                      idLabel: eventsContent.detailLabels.valorantIdLabel,
                      idPlaceholder:
                        eventsContent.detailLabels.valorantIdPlaceholder,
                    }
                  : undefined
            }
            submitLabel={eventsContent.detailLabels.submitLabel}
            submittingLabel={eventsContent.detailLabels.submittingLabel}
          />
        )}
      </section>
    </article>
  );
}
