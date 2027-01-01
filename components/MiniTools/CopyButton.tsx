"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";

type Props = {
  targetId?: string;
  text?: string;
  label?: string;
  className?: string;
};

export function CopyButton({ targetId, text, label = "复制", className }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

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

  const handleCopy = async () => {
    const val = getValue();
    if (!val) return;
    try {
      await navigator.clipboard?.writeText(val);
      setCopied(true);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <span className={`not-prose inline-flex ${className || ""}`}>
      <Button
        size="sm"
        variant="secondary"
        label={copied ? "已复制" : label}
        icon={copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        onClick={handleCopy}
      />
    </span>
  );
}
