"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import { ArrowUpRight, Wrench } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { OverflowList } from "@astryxdesign/core/OverflowList";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { Divider } from "@astryxdesign/core/Divider";

export interface ToolDirectoryItem {
  id: number;
  title: string;
  slug: string | null;
  excerpt: string;
  category: string;
  tags: string[];
  updatedLabel: string;
}

export function ToolsDirectoryClient({
  tools,
}: {
  tools: ToolDirectoryItem[];
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const t of tools) {
      if (!seen.has(t.category)) {
        seen.add(t.category);
        list.push(t.category);
      }
    }
    return list;
  }, [tools]);

  const normalizedQuery = search.trim().toLowerCase();

  const filteredTools = useMemo(() => {
    return tools.filter((t) => {
      if (activeCategory !== "all" && t.category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        t.title.toLowerCase().includes(normalizedQuery) ||
        t.excerpt.toLowerCase().includes(normalizedQuery) ||
        t.category.toLowerCase().includes(normalizedQuery) ||
        t.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [tools, activeCategory, normalizedQuery]);

  const grouped = useMemo(() => {
    const map = new Map<string, ToolDirectoryItem[]>();
    for (const t of filteredTools) {
      if (!map.has(t.category)) {
        map.set(t.category, []);
      }
      map.get(t.category)!.push(t);
    }
    return Array.from(map.entries());
  }, [filteredTools]);

  const pillItems = useMemo(
    () => [
      { value: "all", label: `全部 (${tools.length})` },
      ...categories.map((cat) => ({ value: cat, label: cat })),
    ],
    [categories, tools.length]
  );

  return (
    <VStack gap={8} width="100%" className="min-w-0">
      {/* Search & Category Filter Bar */}
      <VStack gap={3} width="100%" className="min-w-0">
        <HStack
          justify="between"
          vAlign="center"
          wrap="wrap"
          gap={3}
          width="100%"
        >
          <div className="w-full sm:max-w-md">
            <TextInput
              type="search"
              label="搜索小工具"
              isLabelHidden
              size="md"
              startIcon="search"
              hasClear
              placeholder="搜索工具名称、用途或标签…"
              value={search}
              onChange={(val) => setSearch(val)}
              width="100%"
            />
          </div>

          <Text type="supporting" color="secondary" hasTabularNumbers>
            共 {filteredTools.length} 个可用工具
          </Text>
        </HStack>

        {categories.length > 1 && (
          <VStack width="100%" className="min-w-0">
            <OverflowList
              gap={1.5}
              minVisibleItems={2}
              overflowRenderer={(overflowItems) => {
                const activeInOverflow = overflowItems.find(
                  ({ index }) => pillItems[index]?.value === activeCategory
                );
                const triggerLabel = activeInOverflow
                  ? `${pillItems[activeInOverflow.index].label} (+${overflowItems.length})`
                  : `更多分类 (+${overflowItems.length})`;
                return (
                  <DropdownMenu
                    button={{
                      label: triggerLabel,
                      variant: activeInOverflow ? "primary" : "secondary",
                      size: "sm",
                    }}
                    items={overflowItems.map(({ index }) => {
                      const item = pillItems[index];
                      return {
                        label:
                          item.value === activeCategory
                            ? `✓ ${item.label}`
                            : item.label,
                        onClick: () =>
                          setActiveCategory((prev) =>
                            prev === item.value ? "all" : item.value
                          ),
                      };
                    })}
                  />
                );
              }}
            >
              {pillItems.map((item) => (
                <Button
                  key={item.value}
                  size="sm"
                  variant={
                    activeCategory === item.value
                      ? "primary"
                      : item.value === "all"
                        ? "secondary"
                        : "ghost"
                  }
                  label={item.label}
                  onClick={() =>
                    setActiveCategory((prev) =>
                      item.value === "all"
                        ? "all"
                        : prev === item.value
                          ? "all"
                          : item.value
                    )
                  }
                />
              ))}
            </OverflowList>
          </VStack>
        )}
      </VStack>

      {/* Categorized Tool Product Cards */}
      {grouped.length === 0 ? (
        <EmptyState
          isCompact
          title="没有找到匹配的小工具"
          description={
            tools.length === 0
              ? "还没有发布小工具，前往后台「小工具管理」创建第一个吧。"
              : "尝试更换搜索关键词或切换分类。"
          }
          actions={
            search || activeCategory !== "all" ? (
              <Button
                size="sm"
                variant="secondary"
                label="重置筛选"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("all");
                }}
              />
            ) : undefined
          }
        />
      ) : (
        <VStack gap={8} width="100%">
          {grouped.map(([category, items]) => (
            <VStack key={category} gap={4} width="100%">
              <HStack justify="between" vAlign="center" width="100%">
                <Heading level={2}>{category}</Heading>
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {items.length} 个
                </Text>
              </HStack>

              <Grid
                columns={{ minWidth: 280, max: 3, repeat: "fill" }}
                gap={4}
                width="100%"
                align="stretch"
              >
                {items.map((tool) => (
                  <NextLink
                    key={tool.id}
                    href={`/tools/${tool.slug || tool.id}`}
                    className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    <Card
                      padding={5}
                      className="h-full flex flex-col justify-between transition-all duration-200 group-hover:shadow-md group-hover:-translate-y-0.5"
                    >
                      <VStack gap={3} width="100%" justify="between" height="100%">
                        <VStack gap={3} width="100%">
                          <HStack
                            justify="between"
                            vAlign="center"
                            gap={2}
                            width="100%"
                          >
                            <HStack gap={2} vAlign="center">
                              <Card
                                variant="muted"
                                padding={2}
                                className="flex items-center justify-center shrink-0"
                              >
                                <Wrench className="size-4 text-[var(--color-text-primary)]" />
                              </Card>
                              <Badge variant="neutral" label={tool.category} />
                            </HStack>
                            <ArrowUpRight className="size-4 shrink-0 text-[var(--color-text-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-text-primary)]" />
                          </HStack>

                          <VStack gap={1.5} width="100%">
                            <Text
                              type="large"
                              weight="semibold"
                              display="block"
                              maxLines={1}
                              className="truncate"
                            >
                              {tool.title}
                            </Text>
                            <Text
                              type="supporting"
                              color="secondary"
                              display="block"
                              maxLines={2}
                              as="p"
                            >
                              {tool.excerpt || "点击打开即可在浏览器内直接使用。"}
                            </Text>
                          </VStack>
                        </VStack>

                        <VStack gap={2} width="100%" className="pt-2">
                          <Divider />
                          <HStack
                            justify="between"
                            vAlign="center"
                            gap={2}
                            width="100%"
                          >
                            <HStack
                              gap={1}
                              vAlign="center"
                              wrap="nowrap"
                              className="min-w-0 flex-1 overflow-hidden"
                            >
                              {tool.tags.length > 0 ? (
                                tool.tags.slice(0, 2).map((tag) => (
                                  <Token key={tag} size="sm" label={tag} />
                                ))
                              ) : (
                                <Text type="supporting" color="secondary">
                                  即开即用
                                </Text>
                              )}
                            </HStack>
                            {tool.updatedLabel && (
                              <Text
                                type="supporting"
                                color="secondary"
                                hasTabularNumbers
                                className="shrink-0"
                              >
                                {tool.updatedLabel}
                              </Text>
                            )}
                          </HStack>
                        </VStack>
                      </VStack>
                    </Card>
                  </NextLink>
                ))}
              </Grid>
            </VStack>
          ))}
        </VStack>
      )}
    </VStack>
  );
}
