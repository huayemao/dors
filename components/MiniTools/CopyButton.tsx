"use client";

import { CopyToClipboard } from "@/components/copy-to-clipboard";
import { useCallback } from "react";

type Props = {
  targetId?: string;
  text?: string;
  label?: string;
  className?: string;
};

export function CopyButton({ targetId, text, label, className }: Props) {
  const getValue = useCallback(() => {
    if (typeof text === "string") return text;
    if (targetId && typeof document !== "undefined") {
      const el = document.getElementById(targetId);
      if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLOutputElement
      ) {
        return el.value || el.textContent || "";
      }
      return el?.textContent || "";
    }
    return "";
  }, [targetId, text]);

  return (
    <span
      className={`not-prose inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-muted-300 dark:border-muted-600 bg-white dark:bg-muted-800 text-muted-700 dark:text-muted-200 hover:border-primary-500 transition-colors cursor-pointer ${className || ""}`}
    >
      <CopyToClipboard getValue={getValue} className="h-3.5 w-3.5 cursor-pointer" />
      {label && <span>{label}</span>}
    </span>
  );
}
