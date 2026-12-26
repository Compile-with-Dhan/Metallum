"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export type ToastVariant = "info" | "success" | "error";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem extends ToastInput {
  id: number;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_BORDER: Record<ToastVariant, string> = {
  info: "border-l-[var(--color-muted)]",
  success: "border-l-[var(--color-text)]",
  error: "border-l-[var(--color-accent)]",
};

const VARIANT_LABEL: Record<ToastVariant, string> = {
  info: "INFO",
  success: "DONE",
  error: "ERROR",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, variant = "info", durationMs = 3200 }: ToastInput) => {
      const id = nextIdRef.current;
      nextIdRef.current += 1;

      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toasts.length > 0 ? (
        <div
          role="region"
          aria-label="Notifications"
          aria-live="polite"
          className="pointer-events-none fixed bottom-4 left-4 right-4 z-[80] flex flex-col gap-2 sm:left-auto sm:w-[340px]"
        >
          {toasts.map((item) => (
            <div
              key={item.id}
              className={cn(
                "pointer-events-auto flex items-start justify-between gap-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] bg-[var(--color-surface)] p-3.5 shadow-[inset_0_1px_0_var(--color-specular)] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md",
                VARIANT_BORDER[item.variant]
              )}
            >
              <div className="min-w-0 space-y-0.5">
                <p
                  className={cn(
                    "font-mono text-[10px] font-semibold uppercase tracking-wider",
                    item.variant === "error"
                      ? "text-[var(--color-accent)]"
                      : "text-[var(--color-muted)]"
                  )}
                >
                  {VARIANT_LABEL[item.variant]}
                </p>
                <p className="hud-wrap-anywhere text-[13px] font-semibold text-[var(--color-text)]">
                  {item.title}
                </p>
                {item.description ? (
                  <p className="hud-wrap-anywhere text-[12px] text-[var(--color-muted)]">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(item.id)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-transparent font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-text)]"
              >
                X
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => undefined,
    };
  }
  return ctx;
}
