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
import { isSafeExternalHttpsUrl } from "@/lib/validation";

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

  const safeAbstractUrl =
    event.abstractUrl && isSafeExternalHttpsUrl(event.abstractUrl)
      ? event.abstractUrl
      : null;

  return (
    <article className="w-full min-w-0 max-w-[780px] space-y-10 hud-wrap-anywhere">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/events"
          className="text-[14px] font-semibold text-[var(--color-muted)] underline-offset-4 hover:text-[var(--color-text)] hover:underline"
        >
          ← {eventsContent.backLinkLabel}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#register"
            className="glass-pill-solid inline-flex min-h-11 items-center px-5 py-2 text-[12px] font-bold uppercase tracking-[0.1em]"
          >
            {eventsContent.detailLabels.registerHeading}
          </a>
          <CopyEventLinkButton
            label={eventsContent.copyLinkLabel}
            copiedLabel={eventsContent.copiedLinkLabel}
          />
        </div>
      </div>

      <header className="glass-panel space-y-3 rounded-3xl p-6 sm:p-8">
        <p className="editorial-eyebrow">{event.category}</p>
        <h1 className="editorial-heading text-[clamp(2.2rem,5.2vw,3.5rem)]">
          {event.name}
          <span className="text-[var(--color-accent)]">.</span>
        </h1>
        <span aria-hidden="true" className="editorial-bar block" />
        <p className="text-[16px] text-[var(--color-muted)]">{event.summary}</p>
      </header>

      <div
        className={
          event.imageFit === "contain"
            ? "glass-panel relative mx-auto aspect-[3/4] w-full max-w-[420px] overflow-hidden rounded-3xl bg-[#050507]"
            : "glass-panel relative aspect-[16/9] w-full overflow-hidden rounded-3xl bg-[var(--color-surface)]"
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
            className="glass-panel rounded-2xl p-4 sm:p-5"
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
              {row.label}
            </p>
            <p className="mt-1.5 text-[15px] font-semibold text-[var(--color-text)]">
              {row.value}
            </p>
          </div>
        ))}
      </section>

      <section className="glass-panel space-y-2 rounded-3xl p-5 sm:p-7">
        <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
          {eventsContent.detailLabels.description}
        </h2>
        <p className="text-[16px] text-[var(--color-muted)]">
          {event.description}
        </p>
      </section>

      <section className="glass-panel space-y-2 rounded-3xl p-5 sm:p-7">
        <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
          {eventsContent.detailLabels.rules}
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-[16px] text-[var(--color-muted)]">
          {event.rules.map((rule, index) => (
            <li key={`${index}-${rule}`}>{rule}</li>
          ))}
        </ul>
      </section>

      {event.stages && event.stages.length > 0 ? (
        <section className="glass-panel space-y-2 rounded-3xl p-5 sm:p-7">
          <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
            {eventsContent.detailLabels.stages}
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-[16px] text-[var(--color-muted)]">
            {event.stages.map((stage, index) => (
              <li key={`${index}-${stage}`}>{stage}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {event.judgingCriteria && event.judgingCriteria.length > 0 ? (
        <section className="glass-panel space-y-2 rounded-3xl p-5 sm:p-7">
          <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
            {eventsContent.detailLabels.judgingCriteria}
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-[16px] text-[var(--color-muted)]">
            {event.judgingCriteria.map((criterion, index) => (
              <li key={`${index}-${criterion}`}>{criterion}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {safeAbstractUrl ? (
        <section className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5 sm:p-7">
          <h2 className="font-display text-[20px] font-bold text-[var(--color-text)]">
            {eventsContent.detailLabels.abstractLabel}
          </h2>
          <a
            href={safeAbstractUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-3d-secondary inline-flex min-h-11 items-center rounded-full px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]"
          >
            {eventsContent.detailLabels.abstractActionLabel}
          </a>
        </section>
      ) : null}

      {event.faqs && event.faqs.length > 0 ? (
        <section className="glass-panel space-y-3 rounded-3xl p-5 sm:p-7">
          <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
            {eventsContent.detailLabels.faqs}
          </h2>
          <div className="space-y-3">
            {event.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]/60 p-4"
              >
                <p className="text-[15px] font-semibold text-[var(--color-text)]">
                  {faq.question}
                </p>
                <p className="mt-1 text-[14px] text-[var(--color-muted)]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {event.contacts && event.contacts.length > 0 ? (
        <section className="glass-panel space-y-3 rounded-3xl p-5 sm:p-7">
          <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
            {eventsContent.detailLabels.contacts}
          </h2>
          <ul className="space-y-2 text-[15px] text-[var(--color-muted)]">
            {event.contacts.map((contact) => (
              <li
                key={`${contact.name}-${contact.phone}`}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2 last:border-b-0 last:pb-0"
              >
                <span className="font-semibold text-[var(--color-text)]">
                  {contact.name}
                </span>
                <span className="font-mono text-[14px] tabular-nums">
                  {contact.phone}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        id="register"
        className="glass-panel scroll-mt-24 space-y-4 rounded-3xl p-5 sm:p-7"
      >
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
