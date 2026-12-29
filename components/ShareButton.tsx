"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { IconButton } from "@astryxdesign/core/IconButton";

interface ShareButtonProps {
  options?: {
    title?: string | null;
    text?: string | null;
  };
  label?: string;
  copiedLabel?: string;
  size?: "sm" | "md" | "lg";
}

export const ShareButton = ({
  options,
  label = "分享文章",
  copiedLabel = "链接已复制",
  size = "sm",
}: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = useCallback(async () => {
    const shareUrl = window.location.href;
    const payload = {
      title: options?.title ?? document.title,
      ...(options?.text ? { text: options.text } : {}),
      url: shareUrl,
    };

    try {
      const win = window as Window & {
        setShareInfo?: (info: Record<string, unknown>) => void;
      };
      win.setShareInfo?.(payload);
    } catch {
      // Ignore optional third-party share bridge errors
    }

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") {
          return;
        }
      }
    }

    if (navigator?.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
      } catch {
        // Ignore clipboard denial
      }
    }
  }, [options?.text, options?.title]);

  const activeLabel = copied ? copiedLabel : label;

  return (
    <IconButton
      size={size}
      variant="secondary"
      label={activeLabel}
      tooltip={activeLabel}
      icon={copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      onClick={share}
    />
  );
};
