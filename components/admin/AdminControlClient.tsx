"use client";

import { useActionState, useState } from "react";
import {
  updateAccommodationStatus,
  type AccommodationStatusActionState,
} from "@/app/actions/admin-control";
import { siteContent } from "@/content/site";
import type {
  AdminAccommodationRow,
  AdminEventCount,
  AdminRegistrationRow,
} from "@/lib/admin-types";

interface AdminControlClientProps {
  serviceConfigured: boolean;
  canEditAccommodation: boolean;
  eventCounts: AdminEventCount[];
  registrations: AdminRegistrationRow[];
  accommodations: AdminAccommodationRow[];
}

const INITIAL_ACTION_STATE: AccommodationStatusActionState = {
  ok: false,
  message: null,
};

function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toISOString().slice(0, 10);
}

function AccommodationStatusForm({
  requestId,
  currentStatus,
}: {
  requestId: string;
  currentStatus: "pending" | "approved" | "rejected";
}) {
  const [selected, setSelected] = useState(currentStatus);
  const [state, formAction, isPending] = useActionState(
    updateAccommodationStatus,
    INITIAL_ACTION_STATE
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="requestId" value={requestId} />
      <select
        name="status"
        aria-label={siteContent.adminControl.headers.status}
        value={selected}
        onChange={(e) =>
          setSelected(e.target.value as "pending" | "approved" | "rejected")
        }
        className="min-h-9 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 font-mono text-[12px] text-[var(--color-text)]"
      >
        <option value="pending">
          {siteContent.profile.statusLabels.pending}
        </option>
        <option value="approved">
          {siteContent.profile.statusLabels.approved}
        </option>
        <option value="rejected">
          {siteContent.profile.statusLabels.rejected}
        </option>
      </select>
      <button
        type="submit"
        disabled={isPending}
        className="min-h-9 rounded-[4px] bg-[var(--color-accent)] px-3 py-1 font-mono text-[12px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
      >
        {isPending
          ? siteContent.adminControl.updatingStatusLabel
          : siteContent.adminControl.updateStatusLabel}
      </button>
      {state.message ? (
        <span
          className={
            state.ok
              ? "font-mono text-[11px] text-[var(--color-text)]"
              : "font-mono text-[11px] text-[var(--color-accent)]"
          }
        >
          {state.message}
        </span>
      ) : null}
    </form>
  );
}

export function AdminControlClient({
  serviceConfigured,
  canEditAccommodation,
  eventCounts,
  registrations,
  accommodations,
}: AdminControlClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEventSlug, setSelectedEventSlug] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRegistrations = registrations.filter((row) => {
    if (selectedEventSlug !== "all" && row.event_slug !== selectedEventSlug) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      row.full_name,
      row.email,
      row.phone,
      row.college,
      row.event_slug,
      row.team_name ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const filteredAccommodations = accommodations.filter((row) => {
    if (selectedStatus !== "all" && row.status !== selectedStatus) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      row.full_name,
      row.email,
      row.phone,
      row.college,
      row.notes ?? "",
      row.status,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  if (!serviceConfigured) {
    return null;
  }

  const registrationExportHref =
    selectedEventSlug !== "all"
      ? `/api/admin/export?type=registrations&event=${encodeURIComponent(selectedEventSlug)}`
      : "/api/admin/export?type=registrations";

  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {siteContent.adminControl.registrationsHeading}
          </h2>
          <a
            href={registrationExportHref}
            className="hud-btn-press inline-flex min-h-11"
          >
            <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              {siteContent.adminControl.exportCsvLabel}
            </span>
          </a>
        </div>

        <div className="flex flex-wrap gap-2">
          {eventCounts.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() =>
                setSelectedEventSlug((prev) =>
                  prev === item.slug ? "all" : item.slug
                )
              }
              className={
                selectedEventSlug === item.slug
                  ? "inline-flex min-h-9 items-center gap-2 rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-3 py-1 font-mono text-[12px] text-[var(--color-accent)]"
                  : "inline-flex min-h-9 items-center gap-2 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 font-mono text-[12px] text-[var(--color-muted)] hover:text-[var(--color-text)]"
              }
            >
              <span>{item.name}</span>
              <span className="font-semibold text-[var(--color-text)]">
                {item.count}
              </span>
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={siteContent.adminControl.searchPlaceholder}
            aria-label={siteContent.adminControl.searchPlaceholder}
            className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
          />
          <select
            value={selectedEventSlug}
            onChange={(e) => setSelectedEventSlug(e.target.value)}
            aria-label={siteContent.adminControl.headers.event}
            className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
          >
            <option value="all">
              {siteContent.adminControl.allEventsOption}
            </option>
            {eventCounts.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.count})
              </option>
            ))}
          </select>
        </div>

        {filteredRegistrations.length > 0 ? (
          <div className="w-full overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
            <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.participant}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.email}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.phone}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.college}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.event}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.esports}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.submitted}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredRegistrations.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="px-3 py-2.5 font-semibold text-[var(--color-text)]">
                      {row.full_name}
                    </td>
                    <td className="hud-wrap-anywhere px-3 py-2.5 font-mono text-[12px] text-[var(--color-muted)]">
                      {row.email}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] tabular-nums text-[var(--color-text)]">
                      {row.phone}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--color-muted)]">
                      {row.college}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] text-[var(--color-accent)]">
                      {row.event_slug}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] text-[var(--color-muted)]">
                      {row.team_name ?? "-"}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] tabular-nums text-[var(--color-muted)]">
                      {formatDateTime(row.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
            {siteContent.adminControl.noRegistrations}
          </p>
        )}
      </section>

      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {siteContent.adminControl.accommodationHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label={siteContent.adminControl.headers.status}
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)]"
            >
              <option value="all">
                {siteContent.adminControl.allStatusOption}
              </option>
              <option value="pending">
                {siteContent.profile.statusLabels.pending}
              </option>
              <option value="approved">
                {siteContent.profile.statusLabels.approved}
              </option>
              <option value="rejected">
                {siteContent.profile.statusLabels.rejected}
              </option>
            </select>
            <a
              href="/api/admin/export?type=accommodation"
              className="hud-btn-press inline-flex min-h-11"
            >
              <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                {siteContent.adminControl.exportCsvLabel}
              </span>
            </a>
          </div>
        </div>

        {filteredAccommodations.length > 0 ? (
          <div className="w-full overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
            <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.participant}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.email}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.phone}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.college}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.dates}
                  </th>
                  <th className="px-3 py-2.5">
                    {siteContent.adminControl.headers.notes}
                  </th>
                  <th className="px-3 py-2.5">
                    {canEditAccommodation
                      ? siteContent.adminControl.headers.action
                      : siteContent.adminControl.headers.status}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredAccommodations.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="px-3 py-2.5 font-semibold text-[var(--color-text)]">
                      {row.full_name}
                    </td>
                    <td className="hud-wrap-anywhere px-3 py-2.5 font-mono text-[12px] text-[var(--color-muted)]">
                      {row.email}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] tabular-nums text-[var(--color-text)]">
                      {row.phone}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--color-muted)]">
                      {row.college}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] tabular-nums text-[var(--color-text)]">
                      {row.check_in} → {row.check_out}
                    </td>
                    <td className="hud-wrap-anywhere px-3 py-2.5 text-[12px] text-[var(--color-muted)]">
                      {row.notes ?? "-"}
                    </td>
                    <td className="px-3 py-2.5">
                      {canEditAccommodation ? (
                        <AccommodationStatusForm
                          requestId={row.id}
                          currentStatus={row.status}
                        />
                      ) : (
                        <span className="font-mono text-[12px] uppercase text-[var(--color-text)]">
                          {row.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
            {siteContent.adminControl.noAccommodation}
          </p>
        )}
      </section>
    </div>
  );
}
