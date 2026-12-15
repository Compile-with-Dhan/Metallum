"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { workspaceContent } from "@/content/workspace";
import { formatRelativeSeen } from "@/lib/workspace-format";
import type { WorkspaceNotificationItem } from "@/lib/workspace-types";

interface NotificationBellProps {
  initialUnreadCount: number;
  initialItems: WorkspaceNotificationItem[];
  initialNowMs: number;
}

function sanitizeClientLinkPath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.includes("://")
  ) {
    return "/workspace";
  }
  return trimmed;
}

export function NotificationBell({
  initialUnreadCount,
  initialItems,
  initialNowMs,
}: NotificationBellProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pollInFlightRef = useRef(false);
  const pollControllerRef = useRef<AbortController | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [items, setItems] = useState<WorkspaceNotificationItem[]>(initialItems);
  const [nowMs, setNowMs] = useState(initialNowMs);
  const [isMutating, setIsMutating] = useState(false);

  const refreshNotifications = useCallback(async () => {
    if (
      pollInFlightRef.current ||
      (typeof navigator !== "undefined" && !navigator.onLine)
    ) {
      return;
    }

    pollInFlightRef.current = true;
    const controller = new AbortController();
    pollControllerRef.current = controller;
    const timerId = window.setTimeout(() => {
      controller.abort();
    }, 10_000);

    try {
      const response = await fetch("/api/workspace/notifications", {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as {
        ok?: boolean;
        unreadCount?: number;
        items?: WorkspaceNotificationItem[];
      };
      if (data.ok && Array.isArray(data.items)) {
        setItems(data.items);
        setUnreadCount(
          typeof data.unreadCount === "number" ? data.unreadCount : 0
        );
        setNowMs(Date.now());
      }
    } catch {
      return;
    } finally {
      window.clearTimeout(timerId);
      if (pollControllerRef.current === controller) {
        pollControllerRef.current = null;
      }
      pollInFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (!document.hidden && navigator.onLine) {
        void refreshNotifications();
      }
    }, 60_000);

    function handleVisibilityChange() {
      if (!document.hidden && navigator.onLine) {
        void refreshNotifications();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      pollControllerRef.current?.abort();
      pollControllerRef.current = null;
      pollInFlightRef.current = false;
    };
  }, [refreshNotifications]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target;
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [isOpen]);

  function handleToggle() {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      void refreshNotifications();
    }
  }

  async function handleMarkAllRead() {
    if (unreadCount === 0 || isMutating) {
      return;
    }
    setIsMutating(true);
    try {
      const response = await fetch("/api/workspace/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          ok?: boolean;
          unreadCount?: number;
          items?: WorkspaceNotificationItem[];
        };
        if (data.ok && Array.isArray(data.items)) {
          setItems(data.items);
          setUnreadCount(
            typeof data.unreadCount === "number" ? data.unreadCount : 0
          );
          setNowMs(Date.now());
        }
      }
    } finally {
      setIsMutating(false);
    }
  }

  async function handleItemClick(item: WorkspaceNotificationItem) {
    setIsOpen(false);
    const targetPath = sanitizeClientLinkPath(item.link_path);

    if (!item.is_read) {
      setItems((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, is_read: true } : entry
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      try {
        await fetch("/api/workspace/notifications/read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: item.id }),
        });
      } catch {
        void refreshNotifications();
      }
    }

    router.push(targetPath);
  }

  const copy = workspaceContent.notifications;
  const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `${copy.openAriaLabel} (${unreadCount} ${copy.unreadLabel})`
            : copy.openAriaLabel
        }
        className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="square"
          strokeLinejoin="miter"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-accent)] px-1 font-mono text-[10px] font-bold leading-none tabular-nums text-[var(--color-accent-text)]">
            {badgeText}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <section
          role="dialog"
          aria-label={copy.heading}
          className="fixed inset-x-3 top-16 z-50 flex max-h-[75dvh] flex-col rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl lg:absolute lg:inset-x-auto lg:right-0 lg:top-full lg:mt-2 lg:max-h-[480px] lg:w-[380px] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="font-mono text-[12px] font-bold uppercase tracking-wider text-[var(--color-text)]">
                {copy.heading}
              </h2>
              {unreadCount > 0 ? (
                <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[var(--color-accent)]">
                  {unreadCount} {copy.unreadLabel}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0 || isMutating}
                className="inline-flex min-h-9 items-center rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isMutating ? copy.markingAllLabel : copy.markAllReadLabel}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={copy.closeAriaLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] font-mono text-[13px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)] lg:hidden"
              >
                X
              </button>
            </div>
          </div>

          <div
            data-lenis-prevent
            className="min-h-0 flex-1 divide-y divide-[var(--color-border)] overflow-y-auto overscroll-contain"
          >
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center font-mono text-[12px] text-[var(--color-muted)]">
                {copy.emptyState}
              </p>
            ) : (
              items.map((item) => {
                const relativeTime = formatRelativeSeen(
                  item.created_at,
                  nowMs,
                  copy.neverTimeLabel
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`w-full px-4 py-3 text-left transition-colors hover:bg-[var(--color-bg)] ${
                      item.is_read
                        ? "opacity-80"
                        : "border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--color-accent)]">
                        {copy.typeBadges[item.type]}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.email_status === "sent" ||
                        item.email_status === "failed" ? (
                          <span
                            className={`font-mono text-[10px] uppercase ${
                              item.email_status === "failed"
                                ? "text-[var(--color-accent)]"
                                : "text-[var(--color-muted)]"
                            }`}
                          >
                            {copy.emailBadges[item.email_status]}
                          </span>
                        ) : null}
                        <span className="font-mono text-[10px] tabular-nums text-[var(--color-muted)]">
                          {relativeTime}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-[13px] font-semibold leading-snug text-[var(--color-text)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-[var(--color-muted)]">
                      {item.body}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
