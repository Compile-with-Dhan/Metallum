"use client";

import { useSyncExternalStore } from "react";

interface CountdownProps {
  targetIso: string;
  heading: string;
  liveMessage: string;
  tbaNote: string;
  labels: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const COMPACT_LABELS: Record<keyof TimeParts, string> = {
  days: "DAYS",
  hours: "HRS",
  minutes: "MIN",
  seconds: "SEC",
};

function formatUnit(value: number): string {
  return String(value).padStart(2, "0");
}

function getRemainingParts(targetMs: number, nowSec: number): TimeParts | null {
  const diff = targetMs - nowSec * 1000;
  if (diff <= 0) {
    return null;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: formatUnit(days),
    hours: formatUnit(hours),
    minutes: formatUnit(minutes),
    seconds: formatUnit(seconds),
  };
}

function subscribeToSeconds(onStoreChange: () => void): () => void {
  const intervalId = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(intervalId);
}

function getClientSecond(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerSecond(): null {
  return null;
}

const subscribeNoop = () => () => {};
let cachedMountSec: number | null = null;

function getClientMountSecond(): number {
  if (cachedMountSec === null) {
    cachedMountSec = Math.floor(Date.now() / 1000);
  }
  return cachedMountSec;
}

const PLACEHOLDER_PARTS: TimeParts = {
  days: "--",
  hours: "--",
  minutes: "--",
  seconds: "--",
};

function CountdownBoxes({
  units,
}: {
  units: Array<{
    key: keyof TimeParts;
    label: string;
    value: string;
    primary: boolean;
  }>;
}) {
  return (
    <div
      aria-hidden="true"
      className="grid w-full max-w-[460px] grid-cols-4 gap-2 sm:gap-3"
    >
      {units.map((unit) => (
        <div
          key={unit.key}
          className={
            unit.primary
              ? "glass-panel relative overflow-hidden rounded-2xl border-[var(--color-border-strong)] px-2 py-2.5 text-center sm:px-3.5 sm:py-3"
              : "glass-panel relative overflow-hidden rounded-2xl px-2 py-2.5 text-center sm:px-3.5 sm:py-3"
          }
        >
          {unit.primary ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 h-[2px] rounded-full bg-[var(--color-accent)]"
            />
          ) : null}
          <p className="font-display text-[clamp(1.35rem,4.5vw,2.25rem)] font-black leading-none tracking-[-0.04em] tabular-nums text-[var(--color-text)]">
            {unit.value}
          </p>
          <p className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
            <span className="sm:hidden">{COMPACT_LABELS[unit.key]}</span>
            <span className="hidden sm:inline">{unit.label}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

export function Countdown({
  targetIso,
  heading,
  liveMessage,
  tbaNote,
  labels,
}: CountdownProps) {
  const parsedTarget = targetIso ? Date.parse(targetIso) : Number.NaN;
  const hasValidTarget = Number.isFinite(parsedTarget);
  const nowSec = useSyncExternalStore(
    subscribeToSeconds,
    getClientSecond,
    getServerSecond
  );
  const mountSec = useSyncExternalStore(
    subscribeNoop,
    getClientMountSecond,
    getServerSecond
  );

  const srParts =
    mountSec !== null && hasValidTarget
      ? getRemainingParts(parsedTarget, mountSec)
      : null;

  const srSummary =
    mountSec === null || !hasValidTarget
      ? null
      : srParts === null
        ? `${heading}: ${liveMessage}`
        : `${heading}: ${srParts.days} ${labels.days}, ${srParts.hours} ${labels.hours}, ${srParts.minutes} ${labels.minutes}, ${srParts.seconds} ${labels.seconds}`;

  if (nowSec !== null && hasValidTarget) {
    const parts = getRemainingParts(parsedTarget, nowSec);
    if (parts === null) {
      return (
        <div className="w-full max-w-[460px] space-y-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] sm:text-[12px]">
            {heading}
          </p>
          <div className="hud-btn-clip inline-flex bg-[var(--color-accent)] p-[1px]">
            <p className="hud-btn-clip bg-[var(--color-surface)] px-5 py-2.5 font-mono text-[15px] font-semibold tracking-wider text-[var(--color-accent)] sm:text-[16px]">
              {liveMessage}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full max-w-[460px] space-y-2.5 sm:space-y-3">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] sm:text-[12px]">
          {heading}
        </p>
        {srSummary ? (
          <p className="sr-only" aria-live="polite">
            {srSummary}
          </p>
        ) : null}
        <CountdownBoxes
          units={[
            { key: "days", label: labels.days, value: parts.days, primary: true },
            {
              key: "hours",
              label: labels.hours,
              value: parts.hours,
              primary: false,
            },
            {
              key: "minutes",
              label: labels.minutes,
              value: parts.minutes,
              primary: false,
            },
            {
              key: "seconds",
              label: labels.seconds,
              value: parts.seconds,
              primary: false,
            },
          ]}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[460px] space-y-2.5 sm:space-y-3">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] sm:text-[12px]">
        {heading}
      </p>
      <CountdownBoxes
        units={[
          {
            key: "days",
            label: labels.days,
            value: PLACEHOLDER_PARTS.days,
            primary: true,
          },
          {
            key: "hours",
            label: labels.hours,
            value: PLACEHOLDER_PARTS.hours,
            primary: false,
          },
          {
            key: "minutes",
            label: labels.minutes,
            value: PLACEHOLDER_PARTS.minutes,
            primary: false,
          },
          {
            key: "seconds",
            label: labels.seconds,
            value: PLACEHOLDER_PARTS.seconds,
            primary: false,
          },
        ]}
      />
      {!hasValidTarget ? (
        <p className="text-[14px] text-[var(--color-muted)]">{tbaNote}</p>
      ) : null}
    </div>
  );
}
