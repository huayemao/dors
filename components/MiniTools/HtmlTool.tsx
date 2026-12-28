"use client";

import { useState } from "react";

type Props = {
  html: string;
  height?: number | string;
  title?: string;
  className?: string;
};

export function HtmlTool({
  html,
  height = 360,
  title = "Interactive Tool",
  className,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`not-prose my-6 rounded-xl border border-muted-200 dark:border-muted-700 overflow-hidden bg-white dark:bg-muted-900 shadow-sm ${className || ""}`}
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-muted-200 dark:border-muted-700 bg-muted-50 dark:bg-muted-800 text-xs text-muted-600 dark:text-muted-300">
        <span className="font-medium truncate">{title}</span>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="px-2 py-0.5 rounded hover:bg-muted-200 dark:hover:bg-muted-700 transition-colors cursor-pointer"
        >
          {expanded ? "收起" : "放大"}
        </button>
      </div>
      <iframe
        title={title}
        srcDoc={html}
        sandbox="allow-scripts allow-forms allow-downloads allow-modals"
        className="w-full border-0 bg-white"
        style={{ height: expanded ? "75vh" : height }}
      />
    </div>
  );
}
