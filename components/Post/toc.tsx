"use client";

import { useCallback, useMemo, useState } from "react";
import { Outline, type OutlineItem } from "@astryxdesign/core/Outline";
import { Selector } from "@astryxdesign/core/Selector";
import { VStack } from "@astryxdesign/core/VStack";
import type { Toc, TocEntry } from "@stefanprobst/rehype-extract-toc";

function cleanHeadingLabel(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function flattenTocToOutline(entries?: Toc | null): OutlineItem[] {
  if (!entries || entries.length === 0) {
    return [];
  }

  const result: OutlineItem[] = [];

  const walk = (nodes: TocEntry[]) => {
    for (const node of nodes) {
      const label = cleanHeadingLabel(node.value || "");
      if (node.id && label) {
        result.push({
          id: node.id,
          label,
          level: Math.max(1, node.depth || 2),
        });
      }
      if (node.children && node.children.length > 0) {
        walk(node.children);
      }
    }
  };

  walk(entries);
  return result;
}

type TOCProps = {
  toc?: Toc | null;
  items?: OutlineItem[];
  label?: string;
  offset?: number;
  onActiveIdChange?: (id: string) => void;
  onNavigateStart?: (id: string) => void;
};

export default function TOC({
  toc,
  items,
  label = "文章大纲",
  offset = 88,
  onActiveIdChange,
  onNavigateStart,
}: TOCProps) {
  const outlineItems = useMemo(
    () => items ?? flattenTocToOutline(toc),
    [items, toc]
  );

  if (outlineItems.length === 0) {
    return null;
  }

  return (
    <Outline
      items={outlineItems}
      label={label}
      density="compact"
      offset={offset}
      onActiveIdChange={onActiveIdChange}
      onNavigateStart={onNavigateStart}
    />
  );
}

export function MobileOutlineSelector({
  toc,
  items,
  label = "文章大纲",
  placeholder = "跳转至章节…",
}: {
  toc?: Toc | null;
  items?: OutlineItem[];
  label?: string;
  placeholder?: string;
}) {
  const outlineItems = useMemo(
    () => items ?? flattenTocToOutline(toc),
    [items, toc]
  );

  const [selectedId, setSelectedId] = useState<string | undefined>(
    outlineItems[0]?.id
  );

  const options = useMemo(
    () =>
      outlineItems.map((item) => {
        const indent = item.level > 2 ? `${"· ".repeat(item.level - 2)}` : "";
        return {
          value: item.id,
          label: `${indent}${item.label}`,
        };
      }),
    [outlineItems]
  );

  const handleSelect = useCallback((id: string | null) => {
    if (!id) return;
    setSelectedId(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.pushState(null, "", `#${id}`);
    }
  }, []);

  if (outlineItems.length === 0) {
    return null;
  }

  return (
    <VStack
      width="calc(100% + 3rem)"
      className="lg:hidden print:hidden sticky top-[var(--appshell-header-height,56px)] z-20 -mx-6 px-6 py-2.5 bg-[var(--color-background-surface)] border-y border-[var(--color-border)]"
    >
      <Selector
        label={label}
        isLabelHidden
        placeholder={placeholder}
        options={options}
        value={selectedId}
        onChange={handleSelect}
        size="sm"
        width="100%"
      />
    </VStack>
  );
}
