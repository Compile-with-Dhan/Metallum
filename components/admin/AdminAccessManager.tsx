"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import {
  deleteAdminAccessAction,
  grantAdminAccessAction,
  revokeAdminAccessAction,
  type AdminAccessActionState,
} from "@/app/actions/admin-access";
import { adminContent } from "@/content/admin";
import type {
  AdminAccessRecord,
  AdminManagedEventRow,
  AdminPanelRole,
  ProfileDirectoryEntry,
  TeamRole,
  WorkDepartmentRow,
} from "@/lib/admin-types";

interface AdminAccessManagerProps {
  serviceConfigured: boolean;
  tableReady: boolean;
  tableCode: string | null;
  currentAdminEmail: string;
  currentAdminRole: AdminPanelRole;
  seniorAdminEnvEmails: string[];
  entries: AdminAccessRecord[];
  profiles: ProfileDirectoryEntry[];
  departments: WorkDepartmentRow[];
  events: AdminManagedEventRow[];
}

const INITIAL_STATE: AdminAccessActionState = {
  ok: false,
  error: null,
};

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toISOString().slice(0, 10);
}

function getRoleShortLabel(role: TeamRole): string {
  const copy = adminContent.adminControl.accessManager;
  switch (role) {
    case "senior_admin":
      return copy.seniorAdminShortLabel;
    case "admin":
      return copy.adminShortLabel;
    case "team_head":
      return copy.teamHeadShortLabel;
    case "team_member":
      return copy.teamMemberShortLabel;
  }
}

export function AdminAccessManager({
  serviceConfigured,
  tableReady,
  tableCode,
  currentAdminEmail,
  currentAdminRole,
  seniorAdminEnvEmails,
  entries,
  profiles,
  departments,
  events,
}: AdminAccessManagerProps) {
  const [state, formAction, isGrantPending] = useActionState(
    grantAdminAccessAction,
    INITIAL_STATE
  );
  const [profileSearch, setProfileSearch] = useState("");
  const [selectedEmail, setSelectedEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState<TeamRole>("team_head");
  const [noteInput, setNoteInput] = useState("");
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);

  const [confirmRemoveEmail, setConfirmRemoveEmail] = useState<string | null>(
    null
  );
  const [rowMessage, setRowMessage] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isMutating, startTransition] = useTransition();

  const copy = adminContent.adminControl.accessManager;
  const fieldErrors = state.ok ? undefined : state.fieldErrors;
  const isSeniorAdmin = currentAdminRole === "senior_admin";

  const activeDepartments = useMemo(
    () => departments.filter((dept) => dept.is_active),
    [departments]
  );

  const filteredProfiles = useMemo(() => {
    const query = profileSearch.trim().toLowerCase();
    if (!query) {
      return profiles;
    }
    return profiles.filter((p) => {
      const nameMatch = p.full_name?.toLowerCase().includes(query) ?? false;
      const emailMatch = p.email.toLowerCase().includes(query);
      return nameMatch || emailMatch;
    });
  }, [profiles, profileSearch]);

  const deptNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const dept of departments) {
      map.set(dept.slug, dept.name);
    }
    return map;
  }, [departments]);

  const eventTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const ev of events) {
      map.set(ev.slug, ev.title);
    }
    return map;
  }, [events]);

  if (!serviceConfigured) {
    return null;
  }

  function handleSelectProfile(email: string) {
    setSelectedEmail(email);
    const existing = entries.find((item) => item.email === email);
    if (existing) {
      if (
        isSeniorAdmin ||
        (existing.role !== "senior_admin" && existing.role !== "admin")
      ) {
        setSelectedRole(existing.role);
        setNoteInput(existing.note ?? "");
        setSelectedDepartments(existing.department_slugs);
        setSelectedEvents(existing.event_slugs);
      }
    }
  }

  function handleLoadEntry(entry: AdminAccessRecord) {
    setSelectedEmail(entry.email);
    setSelectedRole(entry.role);
    setNoteInput(entry.note ?? "");
    setSelectedDepartments(entry.department_slugs);
    setSelectedEvents(entry.event_slugs);
  }

  function toggleSlug(
    list: string[],
    setter: (next: string[]) => void,
    slug: string
  ) {
    if (list.includes(slug)) {
      setter(list.filter((item) => item !== slug));
    } else {
      setter([...list, slug]);
    }
  }

  function handleRevokeToggle(email: string, currentlyActive: boolean) {
    setRowMessage(null);
    startTransition(async () => {
      const res = await revokeAdminAccessAction(email, !currentlyActive);
      if (res.ok) {
        setRowMessage({ ok: true, message: res.data.message });
      } else {
        setRowMessage({ ok: false, message: res.error ?? "Update failed." });
      }
    });
  }

  function handleRemove(email: string) {
    setRowMessage(null);
    startTransition(async () => {
      const res = await deleteAdminAccessAction(email);
      setConfirmRemoveEmail(null);
      if (res.ok) {
        setRowMessage({ ok: true, message: res.data.message });
      } else {
        setRowMessage({ ok: false, message: res.error ?? "Remove failed." });
      }
    });
  }

  const showScopes =
    selectedRole === "team_head" || selectedRole === "team_member";

  return (
    <section className="space-y-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[24px] font-bold uppercase tracking-wide text-[var(--color-text)] sm:text-[28px]">
          {copy.heading}
        </h2>
        <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[var(--color-accent)]">
          {copy.accessLevelPrefix}: {getRoleShortLabel(currentAdminRole)}
        </span>
      </div>

      {!tableReady ? (
        <aside
          role="status"
          className="rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-3 font-mono text-[12px] font-semibold text-[var(--color-accent)]"
        >
          {tableCode ? `${copy.setupBanner} (${tableCode})` : copy.setupBanner}
        </aside>
      ) : (
        <form
          action={formAction}
          className="space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
        >
          {profiles.length > 0 ? (
            <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <label
                htmlFor="profile-directory-search"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.profilePickerLabel}
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  id="profile-directory-search"
                  type="search"
                  value={profileSearch}
                  onChange={(e) => setProfileSearch(e.target.value)}
                  placeholder={copy.profileSearchPlaceholder}
                  className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
                />
                <select
                  aria-label={copy.profilePickerLabel}
                  value={
                    profiles.some((p) => p.email === selectedEmail)
                      ? selectedEmail
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      handleSelectProfile(e.target.value);
                    }
                  }}
                  className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                >
                  <option value="">
                    {filteredProfiles.length > 0
                      ? copy.profilePickerPlaceholder
                      : copy.noMatchingProfiles}
                  </option>
                  {filteredProfiles.map((profile) => {
                    const seenTag = profile.last_seen_at
                      ? ` · ${formatDate(profile.last_seen_at)}`
                      : "";
                    const label = profile.full_name
                      ? `${profile.full_name} — ${profile.email}${seenTag}`
                      : `${profile.email}${seenTag}`;
                    return (
                      <option key={profile.id} value={profile.email}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="access-email"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.emailLabel}
              </label>
              <input
                id="access-email"
                name="email"
                type="email"
                required
                maxLength={254}
                value={selectedEmail}
                onChange={(e) => setSelectedEmail(e.target.value)}
                placeholder={copy.emailPlaceholder}
                className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[13px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
              />
              {fieldErrors?.email ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="access-role"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.roleLabel}
              </label>
              <select
                id="access-role"
                name="role"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as TeamRole)}
                className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
              >
                {isSeniorAdmin ? (
                  <>
                    <option value="senior_admin">
                      {copy.seniorAdminRoleOption}
                    </option>
                    <option value="admin">{copy.adminRoleOption}</option>
                  </>
                ) : null}
                <option value="team_head">{copy.teamHeadRoleOption}</option>
                <option value="team_member">{copy.teamMemberRoleOption}</option>
              </select>
              {fieldErrors?.role ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {fieldErrors.role}
                </p>
              ) : null}
            </div>

            <div className="min-w-0 space-y-1">
              <label
                htmlFor="access-note"
                className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
              >
                {copy.noteLabel}
              </label>
              <input
                id="access-note"
                name="note"
                type="text"
                maxLength={120}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={copy.notePlaceholder}
                className="min-h-11 w-full min-w-0 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
              />
              {fieldErrors?.note ? (
                <p className="text-[12px] text-[var(--color-accent)]">
                  {fieldErrors.note}
                </p>
              ) : null}
            </div>
          </div>

          {showScopes ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {copy.assignedDepartmentsLabel}
                </p>
                {activeDepartments.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {activeDepartments.map((dept) => {
                      const checked = selectedDepartments.includes(dept.slug);
                      return (
                        <label
                          key={dept.slug}
                          className={
                            checked
                              ? "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                              : "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--color-text)]"
                          }
                        >
                          <input
                            type="checkbox"
                            name="departmentSlugs"
                            value={dept.slug}
                            checked={checked}
                            onChange={() =>
                              toggleSlug(
                                selectedDepartments,
                                setSelectedDepartments,
                                dept.slug
                              )
                            }
                            className="accent-[var(--color-accent)]"
                          />
                          <span>{dept.name}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <p className="font-mono text-[11px] text-[var(--color-muted)]">
                    {copy.noDepartmentsAvailable}
                  </p>
                )}
              </div>

              <div className="space-y-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {copy.assignedEventsLabel}
                </p>
                {events.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {events.map((ev) => {
                      const checked = selectedEvents.includes(ev.slug);
                      return (
                        <label
                          key={ev.slug}
                          className={
                            checked
                              ? "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                              : "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--color-text)]"
                          }
                        >
                          <input
                            type="checkbox"
                            name="eventSlugs"
                            value={ev.slug}
                            checked={checked}
                            onChange={() =>
                              toggleSlug(
                                selectedEvents,
                                setSelectedEvents,
                                ev.slug
                              )
                            }
                            className="accent-[var(--color-accent)]"
                          />
                          <span>{ev.title}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <p className="font-mono text-[11px] text-[var(--color-muted)]">
                    {copy.noEventsAvailable}
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {state.ok ? (
            <p
              role="status"
              className="font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              {state.data.message}
            </p>
          ) : state.error ? (
            <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isGrantPending}
            className="hud-btn-press inline-flex min-h-11 disabled:opacity-60"
          >
            <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              {isGrantPending ? copy.grantingLabel : copy.grantButtonLabel}
            </span>
          </button>
        </form>
      )}

      {rowMessage ? (
        <p
          role={rowMessage.ok ? "status" : "alert"}
          className={
            rowMessage.ok
              ? "font-mono text-[12px] font-semibold text-[var(--color-text)]"
              : "font-mono text-[12px] text-[var(--color-accent)]"
          }
        >
          {rowMessage.message}
        </p>
      ) : null}

      <div className="space-y-2.5">
        {seniorAdminEnvEmails.map((envEmail) => (
          <div
            key={envEmail}
            className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3"
          >
            <span className="hud-wrap-anywhere font-mono text-[13px] font-semibold text-[var(--color-text)]">
              {envEmail}
            </span>
            <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]">
              {copy.seniorAdminEnvBadge}
            </span>
          </div>
        ))}

        {tableReady && entries.length === 0 ? (
          <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-[14px] text-[var(--color-muted)]">
            {copy.noEntries}
          </p>
        ) : null}

        {entries.map((entry) => {
          const isConfirming = confirmRemoveEmail === entry.email;
          const isEscalatedEntry =
            entry.role === "senior_admin" || entry.role === "admin";
          const isSelf = entry.email === currentAdminEmail;
          const canMutateEntry =
            !isSelf && (isSeniorAdmin || !isEscalatedEntry);

          return (
            <div
              key={entry.email}
              className="flex flex-col justify-between gap-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="hud-wrap-anywhere font-mono text-[13px] font-semibold text-[var(--color-text)]">
                    {entry.email}
                  </span>
                  <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] uppercase text-[var(--color-muted)]">
                    {getRoleShortLabel(entry.role)}
                  </span>
                  <span
                    className={
                      entry.is_active
                        ? "rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-accent)]"
                        : "rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
                    }
                  >
                    {entry.is_active ? copy.activeBadge : copy.revokedBadge}
                  </span>
                </div>

                {(entry.department_slugs.length > 0 ||
                  entry.event_slugs.length > 0) ? (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.department_slugs.map((slug) => (
                      <span
                        key={`dept-${slug}`}
                        className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text)]"
                      >
                        {deptNameMap.get(slug) ?? slug}
                      </span>
                    ))}
                    {entry.event_slugs.map((slug) => (
                      <span
                        key={`ev-${slug}`}
                        className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-accent)]"
                      >
                        {eventTitleMap.get(slug) ?? slug}
                      </span>
                    ))}
                  </div>
                ) : null}

                <p className="hud-wrap-anywhere font-mono text-[11px] text-[var(--color-muted)]">
                  {entry.note ? `${entry.note} · ` : ""}
                  {copy.addedByPrefix}: {entry.added_by} ·{" "}
                  {formatDate(entry.created_at)}
                </p>
              </div>

              {canMutateEntry ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => handleLoadEntry(entry)}
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-60"
                  >
                    {copy.editScopeLabel}
                  </button>

                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() =>
                      handleRevokeToggle(entry.email, entry.is_active)
                    }
                    className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-60"
                  >
                    {entry.is_active ? copy.revokeLabel : copy.restoreLabel}
                  </button>

                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleRemove(entry.email)}
                        className="min-h-10 rounded-[6px] bg-[var(--color-accent)] px-3 py-1.5 font-mono text-[12px] font-semibold uppercase text-[var(--color-accent-text)] disabled:opacity-60"
                      >
                        {copy.confirmRemoveLabel}
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => setConfirmRemoveEmail(null)}
                        className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] text-[var(--color-muted)]"
                      >
                        {copy.cancelRemoveLabel}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => setConfirmRemoveEmail(entry.email)}
                      className="min-h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:opacity-60"
                    >
                      {copy.removeLabel}
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
