"use client";

import { useActionState, useState } from "react";
import { saveTeamSectionAction } from "@/app/actions/admin-content";
import { adminContent } from "@/content/admin";
import type { TeamMember } from "@/content/team";
import type { LiveTeamConfig } from "@/lib/admin-types";
import {
  INITIAL_ACTION_STATE,
  SectionFeedbackBanner,
} from "./SectionFeedbackBanner";

export function TeamEditorTab({
  initialTeam,
  disabled,
}: {
  initialTeam: LiveTeamConfig;
  disabled: boolean;
}) {
  const [intro, setIntro] = useState(initialTeam.intro);
  const [members, setMembers] = useState<TeamMember[]>(initialTeam.members);
  const [state, formAction, isPending] = useActionState(
    saveTeamSectionAction,
    INITIAL_ACTION_STATE
  );

  const copy = adminContent.adminControl.siteSectionsManager;

  const updateMember = (idx: number, patch: Partial<TeamMember>) => {
    setMembers((prev) =>
      prev.map((member, i) => (i === idx ? { ...member, ...patch } : member))
    );
  };

  const addMember = () => {
    if (members.length >= 60) return;
    setMembers((prev) => [
      ...prev,
      {
        name: "",
        role: "",
        group: "Student Team",
        photoPath: "",
        linkedin: "",
        consentToPublish: true,
      },
    ]);
  };

  const removeMember = (idx: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const serializedPayload = JSON.stringify({
    intro,
    members,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="payload" value={serializedPayload} />

      <div className="space-y-1">
        <label
          htmlFor="team-intro"
          className="block font-mono text-[12px] font-semibold text-[var(--color-text)]"
        >
          {copy.teamFields.intro}
        </label>
        <input
          id="team-intro"
          type="text"
          maxLength={300}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-[14px] text-[var(--color-text)]"
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
            {copy.teamFields.membersHeading}
          </span>
          <button
            type="button"
            onClick={addMember}
            disabled={members.length >= 60}
            className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50"
          >
            {copy.addItemLabel}
          </button>
        </div>

        {members.map((member, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 font-mono text-[12px] font-semibold text-[var(--color-text)]">
                <input
                  type="checkbox"
                  checked={member.consentToPublish}
                  onChange={(e) =>
                    updateMember(idx, { consentToPublish: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                {copy.teamFields.consentLabel}
              </label>

              <button
                type="button"
                onClick={() => removeMember(idx)}
                className="min-h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              >
                {copy.removeLabel}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.name}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={member.name}
                  onChange={(e) => updateMember(idx, { name: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.role}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={member.role}
                  onChange={(e) => updateMember(idx, { role: e.target.value })}
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.group}
                </label>
                <select
                  value={member.group}
                  onChange={(e) =>
                    updateMember(idx, {
                      group:
                        e.target.value === "Faculty Coordinators"
                          ? "Faculty Coordinators"
                          : "Student Team",
                    })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[14px] text-[var(--color-text)]"
                >
                  <option value="Student Team">Student Team</option>
                  <option value="Faculty Coordinators">
                    Faculty Coordinators
                  </option>
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.photoPath}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="/images/team/member.jpg or https://..."
                  value={member.photoPath}
                  onChange={(e) =>
                    updateMember(idx, { photoPath: e.target.value })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block font-mono text-[11px] font-semibold text-[var(--color-muted)]">
                  {copy.teamFields.linkedinUrl}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="https://linkedin.com/in/..."
                  value={member.linkedin ?? ""}
                  onChange={(e) =>
                    updateMember(idx, { linkedin: e.target.value })
                  }
                  className="min-h-11 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[12px] text-[var(--color-text)]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <SectionFeedbackBanner state={state} />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={disabled || isPending}
          className="min-h-11 rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-accent)] px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-bg)] hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? copy.savingLabel : copy.saveTeamLabel}
        </button>
      </div>
    </form>
  );
}
