"use client";

import React, { useRef, type ComponentProps, type ReactElement } from "react";
import { cn } from "@/lib/utils";
import c from "@/styles/Pre.module.css";
import { CopyToClipboard } from "./copy-to-clipboard";

export const Pre = ({
  children,
  className,
  ...props
}: ComponentProps<"pre">): ReactElement<any> => {
  const preRef = useRef<HTMLPreElement | null>(null);
  const arr = React.Children.toArray(children) as ReactElement<any>[];
  const lidEl = arr.filter((e) => e?.props?.className?.includes?.("language-id"));
  const containerEl = arr.filter((e) =>
    e?.props?.className?.includes?.("code-container")
  );
  const hasShikiParts = containerEl.length > 0;

  return (
    <pre
      {...props}
      ref={preRef}
      className={cn(
        "relative !pt-11 !overflow-x-hidden rounded-[var(--radius-container,12px)] border border-[var(--color-border)]",
        c.shiki,
        className
      )}
    >
      <div className="absolute top-0 right-0 left-0 flex items-center justify-between w-full px-4 py-2 bg-white/5 border-b border-white/10 text-neutral-300">
        <span className="font-mono text-xs lowercase tracking-wide opacity-80">
          {lidEl.length > 0 ? lidEl : "code"}
        </span>
        <div className="flex items-center cursor-pointer opacity-80 hover:opacity-100 transition-opacity">
          <CopyToClipboard
            getValue={() =>
              preRef.current?.querySelector("code")?.innerText ||
              preRef.current?.innerText ||
              ""
            }
          />
        </div>
      </div>
      {hasShikiParts ? containerEl : children}
    </pre>
  );
};
