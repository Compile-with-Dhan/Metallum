"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteAccommodationRequestAction,
  deleteEventRegistrationAction,
  updateAccommodationStatus,
  type AccommodationStatusActionState,
} from "@/app/actions/admin-control";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { adminContent } from "@/content/admin";
import { siteContent } from "@/content/site";
import type {
  AdminAccommodationRow,
  AdminEventCount,
  AdminRegistrationRow,
} from "@/lib/admin-types";

interface AdminControlClientProps {
  serviceConfigured: boolean;
  canManageEntries: boolean;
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

const STATUS_BADGE_VARIANT: Record<
  "pending" | "approved" | "rejected",
  BadgeVariant
> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

function DeleteEntryControl({
  entryId,
  itemLabel,
  onDelete,
  onDeleted,
}: {
  entryId: string;
  itemLabel: string;
  onDelete: (id: string) => Promise<{ ok: boolean; message: string | null }>;
  onDeleted: () => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { showToast } = useToast();

  function handleConfirmDelete() {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await onDelete(entryId);
      if (!result.ok) {
        const message = result.message ?? "Delete failed.";
        setErrorMessage(message);
        showToast({ title: message, variant: "error" });
        return;
      }
      setDialogOpen(false);
      showToast({
        title: "Entry deleted",
        description: itemLabel,
        variant: "success",
      });
      onDeleted();
    });
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setErrorMessage(null);
          setDialogOpen(true);
        }}
        aria-label={`${adminContent.adminControl.deleteEntryLabel} ${itemLabel}`}
        className="text-[var(--color-muted)] hover:text-[var(--color-accent)]"
      >
        {adminContent.adminControl.deleteEntryLabel}
      </Button>
      <ConfirmDialog
        open={dialogOpen}
        onClose={() => {
          if (!isPending) {
            setDialogOpen(false);
            setErrorMessage(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title={adminContent.adminControl.confirmDeleteLabel}
        description={itemLabel}
        confirmLabel={adminContent.adminControl.confirmDeleteLabel}
        confirmingLabel={adminContent.adminControl.deletingLabel}
        cancelLabel={adminContent.adminControl.cancelDeleteLabel}
        isPending={isPending}
        errorMessage={errorMessage}
      />
    </>
  );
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
  const { showToast } = useToast();

  useEffect(() => {
    if (!state.message) return;
    showToast({
      title: state.message,
      variant: state.ok ? "success" : "error",
    });
  }, [state, showToast]);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="requestId" value={requestId} />
      <Select
        name="status"
        aria-label={adminContent.adminControl.headers.status}
        value={selected}
        onChange={(e) =>
          setSelected(e.target.value as "pending" | "approved" | "rejected")
        }
        className="min-h-9 w-auto rounded-[4px] px-2 py-1 text-[12px]"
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
      </Select>
      <Button
        type="submit"
        variant="primary"
        size="sm"
        disabled={isPending}
        className="rounded-[4px]"
      >
        {isPending
          ? adminContent.adminControl.updatingStatusLabel
          : adminContent.adminControl.updateStatusLabel}
      </Button>
    </form>
  );
}

export function AdminControlClient({
  serviceConfigured,
  canManageEntries,
  eventCounts,
  registrations,
  accommodations,
}: AdminControlClientProps) {
  const router = useRouter();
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
            {adminContent.adminControl.registrationsHeading}
          </h2>
          <a
            href={registrationExportHref}
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            {adminContent.adminControl.exportCsvLabel}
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
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={adminContent.adminControl.searchPlaceholder}
            aria-label={adminContent.adminControl.searchPlaceholder}
          />
          <Select
            value={selectedEventSlug}
            onChange={(e) => setSelectedEventSlug(e.target.value)}
            aria-label={adminContent.adminControl.headers.event}
          >
            <option value="all">
              {adminContent.adminControl.allEventsOption}
            </option>
            {eventCounts.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.count})
              </option>
            ))}
          </Select>
        </div>

        {filteredRegistrations.length > 0 ? (
          <div className="w-full overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
            <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.participant}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.email}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.phone}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.college}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.event}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.esports}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.submitted}
                  </th>
                  {canManageEntries ? (
                    <th className="px-3 py-2.5">
                      {adminContent.adminControl.headers.action}
                    </th>
                  ) : null}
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
                    {canManageEntries ? (
                      <td className="px-3 py-2.5">
                        <DeleteEntryControl
                          entryId={row.id}
                          itemLabel={`${row.full_name} (${row.event_slug})`}
                          onDelete={deleteEventRegistrationAction}
                          onDeleted={() => router.refresh()}
                        />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title={adminContent.adminControl.noRegistrations} />
        )}
      </section>

      <section className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
            {adminContent.adminControl.accommodationHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label={adminContent.adminControl.headers.status}
              className="w-auto"
            >
              <option value="all">
                {adminContent.adminControl.allStatusOption}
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
            </Select>
            <a
              href="/api/admin/export?type=accommodation"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              {adminContent.adminControl.exportCsvLabel}
            </a>
          </div>
        </div>

        {filteredAccommodations.length > 0 ? (
          <div className="w-full overflow-x-auto rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)]">
            <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.participant}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.email}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.phone}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.college}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.dates}
                  </th>
                  <th className="px-3 py-2.5">
                    {adminContent.adminControl.headers.notes}
                  </th>
                  <th className="px-3 py-2.5">
                    {canManageEntries
                      ? adminContent.adminControl.headers.action
                      : adminContent.adminControl.headers.status}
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
                    <td className="hud-wrap-anywhere px-3 py-2.5 text-[var(--color-muted)] text-[12px]">
                      {row.notes ?? "-"}
                    </td>
                    <td className="px-3 py-2.5">
                      {canManageEntries ? (
                        <div className="space-y-2">
                          <AccommodationStatusForm
                            requestId={row.id}
                            currentStatus={row.status}
                          />
                          <DeleteEntryControl
                            entryId={row.id}
                            itemLabel={`${row.full_name} (${row.check_in})`}
                            onDelete={deleteAccommodationRequestAction}
                            onDeleted={() => router.refresh()}
                          />
                        </div>
                      ) : (
                        <Badge variant={STATUS_BADGE_VARIANT[row.status]}>
                          {row.status}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title={adminContent.adminControl.noAccommodation} />
        )}
      </section>
    </div>
  );
}
