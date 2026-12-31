"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Paperclip,
  Presentation,
} from "lucide-react";

export interface AttachmentCardProps {
  name?: string;
  url?: string;
  size?: string;
  type?: string;
  desc?: string;
  children?: React.ReactNode;
}

interface FileVisualInfo {
  label: string;
  icon: React.ReactNode;
  tileClass: string;
  pillClass: string;
  previewable: boolean;
}

function getExtension(name?: string, url?: string, explicitType?: string): string {
  if (explicitType && explicitType.trim()) {
    return explicitType.trim().toLowerCase().replace(/^\./, "");
  }
  const candidate = (name || url || "").split(/[?#]/)[0];
  const lastDot = candidate.lastIndexOf(".");
  if (lastDot > 0 && lastDot < candidate.length - 1) {
    return candidate.slice(lastDot + 1).toLowerCase();
  }
  return "";
}

function getFileVisualInfo(ext: string): FileVisualInfo {
  if (ext === "pdf") {
    return {
      label: "PDF",
      icon: <FileText className="size-5" />,
      tileClass: "bg-rose-50 text-rose-600 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/50",
      pillClass: "bg-rose-100/80 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300",
      previewable: true,
    };
  }
  if (["zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "xz"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <FileArchive className="size-5" />,
      tileClass: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50",
      pillClass: "bg-amber-100/80 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
      previewable: false,
    };
  }
  if (["xls", "xlsx", "csv", "numbers", "ods"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <FileSpreadsheet className="size-5" />,
      tileClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50",
      pillClass: "bg-emerald-100/80 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
      previewable: false,
    };
  }
  if (["ppt", "pptx", "key", "odp"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <Presentation className="size-5" />,
      tileClass: "bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/50",
      pillClass: "bg-orange-100/80 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300",
      previewable: false,
    };
  }
  if (["doc", "docx", "pages", "rtf", "txt", "md", "markdown"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <FileText className="size-5" />,
      tileClass: "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50",
      pillClass: "bg-sky-100/80 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300",
      previewable: ["txt", "md", "markdown"].includes(ext),
    };
  }
  if (["mp3", "wav", "flac", "m4a", "ogg", "aac"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <FileAudio className="size-5" />,
      tileClass: "bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/50",
      pillClass: "bg-violet-100/80 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300",
      previewable: true,
    };
  }
  if (["mp4", "mov", "webm", "mkv", "avi"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <FileVideo className="size-5" />,
      tileClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/50",
      pillClass: "bg-indigo-100/80 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300",
      previewable: true,
    };
  }
  if (["png", "jpg", "jpeg", "webp", "svg", "gif", "avif"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      icon: <FileImage className="size-5" />,
      tileClass: "bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/50",
      pillClass: "bg-teal-100/80 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300",
      previewable: true,
    };
  }
  if (
    ["js", "ts", "tsx", "jsx", "py", "json", "yaml", "yml", "sql", "html", "css", "sh"].includes(
      ext
    )
  ) {
    return {
      label: ext.toUpperCase(),
      icon: <FileCode className="size-5" />,
      tileClass: "bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700/70",
      pillClass: "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      previewable: true,
    };
  }

  return {
    label: ext ? ext.toUpperCase() : "FILE",
    icon: <Paperclip className="size-5" />,
    tileClass:
      "bg-stone-100 text-stone-700 border-stone-200/80 dark:bg-stone-800/70 dark:text-stone-300 dark:border-stone-700/70",
    pillClass:
      "bg-stone-200/70 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
    previewable: false,
  };
}

function getDisplayHost(url?: string): string {
  if (!url) return "";
  if (url.startsWith("/")) return "站内附件";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function AttachmentCard({
  name,
  url,
  size,
  type,
  desc,
  children,
}: AttachmentCardProps) {
  const [copied, setCopied] = useState(false);

  const safeUrl = (url || "").trim();
  const displayName =
    (name || "").trim() ||
    (safeUrl ? decodeURIComponent(safeUrl.split("/").pop()?.split("?")[0] || "未命名附件") : "未命名附件");

  const ext = getExtension(displayName, safeUrl, type);
  const visual = getFileVisualInfo(ext);
  const hostLabel = getDisplayHost(safeUrl);

  const handleCopy = async () => {
    if (!safeUrl) return;
    try {
      const fullUrl =
        safeUrl.startsWith("/") && typeof window !== "undefined"
          ? `${window.location.origin}${safeUrl}`
          : safeUrl;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="not-prose my-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-surface)] p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        {/* Left File Type Icon Tile */}
        <div
          className={`flex size-12 shrink-0 items-center justify-center rounded-xl border ${visual.tileClass}`}
        >
          {visual.icon}
        </div>

        {/* Middle Info */}
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-center gap-2 min-w-0">
            <span
              title={displayName}
              className="truncate text-[15px] font-semibold text-[var(--color-text-primary)] leading-snug"
            >
              {displayName}
            </span>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider ${visual.pillClass}`}
            >
              {visual.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[var(--color-text-secondary)]">
            {size ? <span className="tabular-nums font-medium">{size}</span> : null}
            {size && hostLabel ? <span className="opacity-50">·</span> : null}
            {hostLabel ? <span>{hostLabel}</span> : null}
          </div>

          {desc ? (
            <p className="m-0 pt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {desc}
            </p>
          ) : null}

          {children ? (
            <div className="pt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)] [&>p]:m-0">
              {children}
            </div>
          ) : null}
        </div>

        {/* Right Actions */}
        {safeUrl ? (
          <div className="flex shrink-0 items-center gap-1.5 sm:self-center">
            <button
              type="button"
              onClick={handleCopy}
              title={copied ? "已复制链接" : "复制附件链接"}
              aria-label="复制附件链接"
              className="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-muted)] hover:text-[var(--color-text-primary)]"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-600" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>

            {visual.previewable && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)] px-2.5 text-xs font-medium text-[var(--color-text-primary)] no-underline transition-colors hover:bg-[var(--color-background-muted)]"
              >
                <ExternalLink className="size-3.5" />
                <span>预览</span>
              </a>
            )}

            <a
              href={safeUrl}
              download={displayName}
              target={safeUrl.startsWith("http") ? "_blank" : undefined}
              rel={safeUrl.startsWith("http") ? "noopener noreferrer" : undefined}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--color-text-primary)] px-3 text-xs font-medium text-[var(--color-background-surface)] no-underline transition-opacity hover:opacity-90"
            >
              <Download className="size-3.5" />
              <span>下载</span>
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
