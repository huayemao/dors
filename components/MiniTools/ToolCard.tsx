"use client";

import { ExternalLink, Wrench } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type ToolInfo = {
  id: number;
  title?: string | null;
  slug?: string | null;
  excerpt?: string | null;
  posts_category_links?: Array<{ categories?: { name?: string | null } | null }>;
};

type Props = {
  id?: number | string;
  slug?: string;
  title?: string;
  description?: string;
  embed?: boolean;
  height?: number | string;
};

export function ToolCard({
  id,
  slug,
  title: propTitle,
  description: propDesc,
  embed = false,
  height = 420,
}: Props) {
  const [tool, setTool] = useState<ToolInfo | null>(null);
  const [open, setOpen] = useState(embed);

  const key = slug || (id !== undefined ? String(id) : "");

  useEffect(() => {
    if (!key) return;
    let active = true;
    fetch("/api/getPost", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slug ? { slug } : { id: Number(id) }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setTool(data.data || data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id, slug, key]);

  const href = key ? `/tools/${key}` : "/tools";
  const displayTitle = propTitle || tool?.title || (key ? `小工具 #${key}` : "在线小工具");
  const displayDesc = propDesc || tool?.excerpt || "";
  const category = tool?.posts_category_links?.[0]?.categories?.name;

  return (
    <div className="not-prose my-6 rounded-xl border border-muted-200 dark:border-muted-700 bg-white dark:bg-muted-900 shadow-sm overflow-hidden">
      <div className="flex items-start justify-between gap-4 p-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 p-2 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shrink-0">
            <Wrench className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-muted-800 dark:text-white truncate">
                {displayTitle}
              </span>
              {category && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted-100 dark:bg-muted-800 text-muted-500 dark:text-muted-400">
                  {category}
                </span>
              )}
            </div>
            {displayDesc && (
              <p className="mt-1 text-xs text-muted-500 dark:text-muted-400 line-clamp-2">
                {displayDesc}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {key && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="px-2.5 py-1 text-xs font-medium rounded-md border border-muted-300 dark:border-muted-600 text-muted-700 dark:text-muted-200 hover:border-primary-500 hover:text-primary-500 transition-colors cursor-pointer"
            >
              {open ? "收起" : "展开使用"}
            </button>
          )}
          <Link
            href={href}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-primary-500 text-white hover:bg-primary-600 transition-colors"
          >
            打开
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
      {open && key && (
        <div className="border-t border-muted-200 dark:border-muted-700 bg-muted-50 dark:bg-muted-950">
          <iframe
            title={displayTitle}
            src={href}
            className="w-full border-0"
            style={{ height }}
          />
        </div>
      )}
    </div>
  );
}
