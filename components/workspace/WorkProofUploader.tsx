"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { workspaceContent } from "@/content/workspace";
import { formatFileSize } from "@/lib/workspace-format";
import type { WorkspaceSubmissionItem } from "@/lib/workspace-types";

interface WorkProofUploaderProps {
  sessionId: string;
  files: WorkspaceSubmissionItem[];
  onFilesChange: (nextFiles: WorkspaceSubmissionItem[]) => void;
  disabled?: boolean;
}

const MAX_CLIENT_BYTES = 4 * 1024 * 1024;
const MAX_CLIENT_FILES = 3;
const UPLOAD_TIMEOUT_MS = 45_000;
const REMOVE_TIMEOUT_MS = 10_000;
const ALLOWED_EXTS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "pdf",
  "docx",
  "pptx",
  "xlsx",
  "txt",
]);

function getExtension(fileName: string): string {
  const parts = fileName.trim().split(".");
  if (parts.length < 2) return "";
  return parts[parts.length - 1].toLowerCase();
}

export function WorkProofUploader({
  sessionId,
  files,
  onFilesChange,
  disabled = false,
}: WorkProofUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const uploadControllerRef = useRef<AbortController | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      uploadControllerRef.current?.abort();
      uploadControllerRef.current = null;
    };
  }, []);

  const copy = workspaceContent.uploader;
  const limitReached = files.length >= MAX_CLIENT_FILES;

  async function uploadSingleFile(file: File) {
    if (disabled || isUploading || limitReached) {
      return;
    }

    setErrorMessage(null);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorMessage("You are offline. Reconnect before uploading files.");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return;
    }

    if (file.size === 0) {
      setErrorMessage("Selected file is empty.");
      return;
    }

    if (file.size > MAX_CLIENT_BYTES) {
      setErrorMessage("File exceeds the 4 MB limit.");
      return;
    }

    const ext = getExtension(file.name);
    if (!ALLOWED_EXTS.has(ext)) {
      setErrorMessage(
        "Unsupported file type. Allowed: PNG, JPG, WEBP, PDF, DOCX, PPTX, XLSX, TXT."
      );
      return;
    }

    setIsUploading(true);
    const controller = new AbortController();
    uploadControllerRef.current = controller;
    const timerId = window.setTimeout(() => {
      controller.abort();
    }, UPLOAD_TIMEOUT_MS);

    try {
      const formData = new FormData();
      formData.append("sessionId", sessionId);
      formData.append("file", file);

      const response = await fetch("/api/workspace/upload", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
        signal: controller.signal,
      });

      const body = (await response.json()) as {
        ok?: boolean;
        error?: string;
        submission?: WorkspaceSubmissionItem;
      };

      if (!response.ok || !body.ok || !body.submission) {
        setErrorMessage(body.error ?? "Upload failed. Try again.");
        return;
      }

      onFilesChange([...files, body.submission]);
      router.refresh();
    } catch {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setErrorMessage("You are offline. Reconnect before uploading files.");
      } else {
        setErrorMessage(
          "Upload timed out on slow connection. Check your internet and try again."
        );
      }
    } finally {
      window.clearTimeout(timerId);
      if (uploadControllerRef.current === controller) {
        uploadControllerRef.current = null;
      }
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  async function handleRemove(submissionId: string) {
    if (disabled || isUploading || removingId) {
      return;
    }

    setErrorMessage(null);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorMessage("You are offline. Reconnect before removing files.");
      return;
    }

    setRemovingId(submissionId);
    const controller = new AbortController();
    const timerId = window.setTimeout(() => {
      controller.abort();
    }, REMOVE_TIMEOUT_MS);

    try {
      const response = await fetch(
        `/api/workspace/submissions/${encodeURIComponent(submissionId)}`,
        {
          method: "DELETE",
          credentials: "same-origin",
          signal: controller.signal,
        }
      );

      const body = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !body.ok) {
        setErrorMessage(body.error ?? "Could not remove file.");
        return;
      }

      onFilesChange(files.filter((item) => item.id !== submissionId));
      router.refresh();
    } catch {
      setErrorMessage(
        "Request timed out on slow connection. Check your internet and try again."
      );
    } finally {
      window.clearTimeout(timerId);
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
          {workspaceContent.stopModal.attachmentsHeading} ({files.length}/
          {MAX_CLIENT_FILES})
        </p>
        <p className="font-mono text-[10px] text-[var(--color-muted)]">
          {copy.limitsLabel}
        </p>
      </div>

      {!limitReached ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) {
              void uploadSingleFile(dropped);
            }
          }}
          className={
            isDragging
              ? "flex flex-col items-center justify-center gap-2 rounded-[6px] border border-dashed border-[var(--color-accent)] bg-[var(--color-surface)] p-4 text-center"
              : "flex flex-col items-center justify-center gap-2 rounded-[6px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center"
          }
        >
          <input
            ref={inputRef}
            id="work-proof-file-input"
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf,.docx,.pptx,.xlsx,.txt"
            disabled={disabled || isUploading}
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) {
                void uploadSingleFile(picked);
              }
            }}
            className="sr-only"
          />

          <label
            htmlFor="work-proof-file-input"
            className={
              disabled || isUploading
                ? "inline-flex min-h-11 cursor-not-allowed items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-muted)] opacity-60"
                : "inline-flex min-h-11 cursor-pointer items-center rounded-[6px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)]"
            }
          >
            {isUploading ? copy.uploadingLabel : copy.pickFileLabel}
          </label>

          <p className="text-[12px] text-[var(--color-muted)]">
            {copy.dropHint}
          </p>
          <p className="font-mono text-[10px] text-[var(--color-muted)]">
            {copy.allowedFormatsLabel}
          </p>
          <p className="font-mono text-[10px] text-[var(--color-muted)]">
            On slow mobile data, you can also paste a Google Drive / Figma / Canva link below.
          </p>
        </div>
      ) : (
        <p className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-mono text-[11px] text-[var(--color-muted)]">
          {copy.limitReachedLabel}
        </p>
      )}

      {errorMessage ? (
        <p role="alert" className="font-mono text-[12px] text-[var(--color-accent)]">
          {errorMessage}
        </p>
      ) : null}

      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((item) => {
            const isRemoving = removingId === item.id;
            return (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="hud-wrap-anywhere font-mono text-[12px] font-semibold text-[var(--color-text)]">
                      {item.file_name}
                    </span>
                    <span className="rounded-[4px] border border-[var(--color-accent)] bg-[var(--color-bg)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-accent)]">
                      {copy.verifiedBadge}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--color-muted)]">
                    {formatFileSize(item.file_size_bytes)}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={`/api/workspace/submissions/${encodeURIComponent(item.id)}/download`}
                    className="inline-flex min-h-9 items-center rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-text)] hover:border-[var(--color-accent)]"
                  >
                    {copy.downloadLabel}
                  </a>
                  <button
                    type="button"
                    disabled={disabled || isUploading || Boolean(removingId)}
                    onClick={() => handleRemove(item.id)}
                    className="min-h-9 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] disabled:opacity-50"
                  >
                    {isRemoving ? copy.removingLabel : copy.removeLabel}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
