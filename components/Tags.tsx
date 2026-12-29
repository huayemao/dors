"use client";

import { useContext, useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { TagsContext } from "@/contexts/tags";

export function Tags({ simple = false }: { simple?: boolean }) {
  const tags = useContext(TagsContext);
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<string, boolean>
  >({});

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filteredTags = useMemo(() => {
    return tags.filter((tag) => {
      if (!tag.name) return false;
      if (!normalizedQuery) return true;
      return tag.name.toLowerCase().includes(normalizedQuery);
    });
  }, [tags, normalizedQuery]);

  const groupedTags = useMemo(() => {
    const groups: Record<string, typeof tags> = {};
    for (const tag of filteredTags) {
      if (!tag.name) continue;
      const firstLetter = tag.name.charAt(0).toUpperCase();
      if (!groups[firstLetter]) {
        groups[firstLetter] = [];
      }
      groups[firstLetter].push(tag);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredTags]);

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [group]: !prev[group],
    }));
  };

  const displaySimpleTags = filteredTags.slice(0, 12);

  return (
    <VStack gap={5} width="100%">
      <TextInput
        type="search"
        label="搜索标签"
        isLabelHidden
        startIcon="search"
        hasClear
        placeholder="搜索标签…"
        value={searchTerm}
        onChange={(value) => setSearchTerm(value)}
        width="100%"
      />

      {filteredTags.length === 0 ? (
        <EmptyState
          isCompact
          title="没有找到匹配的标签"
          description="试试更换关键词，或清空搜索查看全部标签。"
          actions={
            searchTerm ? (
              <Button
                label="清空搜索"
                variant="secondary"
                size="sm"
                onClick={() => setSearchTerm("")}
              />
            ) : undefined
          }
        />
      ) : simple ? (
        <HStack gap={2} wrap="wrap" vAlign="center">
          {displaySimpleTags.map(({ name, id, tags_posts_links }) => (
            <Token
              key={id}
              size="sm"
              label={name || "标签"}
              href={`/tags/${id}`}
              endContent={
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {tags_posts_links.length}
                </Text>
              }
            />
          ))}
          <Button label="更多标签" variant="ghost" size="sm" href="/tags" />
        </HStack>
      ) : normalizedQuery ? (
        <HStack gap={2} wrap="wrap" vAlign="center">
          {filteredTags.map(({ name, id, tags_posts_links }) => (
            <Token
              key={id}
              size="md"
              label={name || "标签"}
              href={`/tags/${id}`}
              endContent={
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {tags_posts_links.length}
                </Text>
              }
            />
          ))}
        </HStack>
      ) : (
        <VStack gap={4} width="100%">
          {groupedTags.map(([group, groupTags], idx) => {
            const isCollapsed = Boolean(collapsedGroups[group]);

            return (
              <VStack key={group} gap={3} width="100%">
                {idx > 0 && <Divider />}
                <HStack justify="between" vAlign="center" width="100%">
                  <HStack gap={2} vAlign="center">
                    <Heading level={3}>{group}</Heading>
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {groupTags.length} 个标签
                    </Text>
                  </HStack>
                  <Button
                    variant="ghost"
                    size="sm"
                    label={isCollapsed ? "展开" : "收起"}
                    endContent={
                      isCollapsed ? (
                        <ChevronDown className="size-3.5" />
                      ) : (
                        <ChevronUp className="size-3.5" />
                      )
                    }
                    onClick={() => toggleGroup(group)}
                  />
                </HStack>
                {!isCollapsed && (
                  <HStack gap={2} wrap="wrap" vAlign="center">
                    {groupTags.map(({ name, id, tags_posts_links }) => (
                      <Token
                        key={id}
                        size="md"
                        label={name || "标签"}
                        href={`/tags/${id}`}
                        endContent={
                          <Text
                            type="supporting"
                            color="secondary"
                            hasTabularNumbers
                          >
                            {tags_posts_links.length}
                          </Text>
                        }
                      />
                    ))}
                  </HStack>
                )}
              </VStack>
            );
          })}
        </VStack>
      )}
    </VStack>
  );
}
