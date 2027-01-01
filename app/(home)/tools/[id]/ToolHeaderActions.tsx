"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, LayoutGrid, PenLine, Share2, Wrench, X } from "lucide-react";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Drawer } from "@astryxdesign/core/Drawer";
import { TextInput } from "@astryxdesign/core/TextInput";
import { List, ListItem } from "@astryxdesign/core/List";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";

export interface ToolSwitcherItem {
  id: number;
  title: string;
  excerpt: string;
  href: string;
  category: string;
}

export function ToolHeaderActions({
  currentId,
  allTools,
  canEdit = false,
  editHref,
}: {
  currentId: number;
  allTools: ToolSwitcherItem[];
  canEdit?: boolean;
  editHref?: string;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const groupedTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? allTools.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.excerpt.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        )
      : allTools;

    const map = new Map<string, ToolSwitcherItem[]>();
    for (const t of filtered) {
      if (!map.has(t.category)) map.set(t.category, []);
      map.get(t.category)!.push(t);
    }
    return Array.from(map.entries());
  }, [allTools, query]);

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <>
      <HStack gap={1.5} vAlign="center" className="shrink-0">
        <Button
          size="sm"
          variant="secondary"
          label={`全部小工具 (${allTools.length})`}
          icon={<LayoutGrid className="size-3.5" />}
          onClick={() => setDrawerOpen(true)}
        />

        {canEdit && editHref && (
          <Button
            size="sm"
            variant="secondary"
            label="编辑"
            href={editHref}
            icon={<PenLine className="size-3.5" />}
          />
        )}

        <Button
          size="sm"
          variant="ghost"
          label={copied ? "已复制链接" : "分享"}
          icon={
            copied ? (
              <Check className="size-3.5" />
            ) : (
              <Share2 className="size-3.5" />
            )
          }
          onClick={handleShare}
        />
      </HStack>

      <Drawer
        isOpen={drawerOpen}
        onOpenChange={setDrawerOpen}
        label="全部小工具导航"
        side="start"
        width={340}
        padding={5}
      >
        <VStack gap={4} width="100%">
          <HStack justify="between" vAlign="center" width="100%">
            <HStack gap={2} vAlign="center">
              <Wrench className="size-4 text-[var(--color-text-secondary)]" />
              <Heading level={3}>全部小工具</Heading>
            </HStack>
            <IconButton
              size="sm"
              variant="ghost"
              label="关闭"
              icon={<X className="size-4" />}
              onClick={() => setDrawerOpen(false)}
            />
          </HStack>

          <TextInput
            type="search"
            label="搜索小工具"
            isLabelHidden
            size="sm"
            startIcon="search"
            hasClear
            placeholder="快速查找小工具…"
            value={query}
            onChange={(val) => setQuery(val)}
            width="100%"
          />

          <Button
            size="sm"
            variant="secondary"
            label="返回工具箱首页"
            href="/tools"
            width="100%"
            onClick={() => setDrawerOpen(false)}
          />

          <Divider />

          {groupedTools.length === 0 ? (
            <EmptyState
              isCompact
              title="没有匹配的小工具"
              description="试试清空搜索关键词。"
            />
          ) : (
            <VStack gap={4} width="100%">
              {groupedTools.map(([category, items]) => (
                <VStack key={category} gap={1.5} width="100%">
                  <Text
                    type="supporting"
                    color="secondary"
                    weight="semibold"
                    className="px-2 uppercase tracking-wider text-xs"
                  >
                    {category}
                  </Text>
                  <List density="compact" edge="padded">
                    {items.map((tool) => (
                      <ListItem
                        key={tool.id}
                        href={tool.href}
                        label={tool.title}
                        description={tool.excerpt || undefined}
                        isSelected={tool.id === currentId}
                        onClick={() => setDrawerOpen(false)}
                      />
                    ))}
                  </List>
                </VStack>
              ))}
            </VStack>
          )}
        </VStack>
      </Drawer>
    </>
  );
}
