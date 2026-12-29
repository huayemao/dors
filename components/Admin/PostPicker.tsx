"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Badge } from "@astryxdesign/core/Badge";
import { IconButton } from "@astryxdesign/core/IconButton";
import { List, ListItem } from "@astryxdesign/core/List";
import { Card } from "@astryxdesign/core/Card";

export interface PostPickerItem {
  id: number;
  title: string | null;
  slug?: string | null;
  type?: string;
}

const TYPE_LABELS: Record<string, string> = {
  normal: "文章",
  book: "知识库",
  tool: "小工具",
  page: "页面",
  collection: "合集",
  "diary-collection": "日记",
};

interface PostPickerProps {
  label?: string;
  description?: string;
  placeholder?: string;
  value: number[];
  onChange: (nextIds: number[]) => void;
  initialPosts?: PostPickerItem[];
}

export function PostPicker({
  label = "选择文章",
  description,
  placeholder = "输入标题、Slug 或文章 ID 搜索…",
  value,
  onChange,
  initialPosts,
}: PostPickerProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PostPickerItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [metaMap, setMetaMap] = useState<Record<number, PostPickerItem>>(() => {
    const map: Record<number, PostPickerItem> = {};
    if (initialPosts) {
      for (const p of initialPosts) {
        map[p.id] = p;
      }
    }
    return map;
  });

  // Hydrate missing metadata for pre-selected IDs
  const missingIdsKey = useMemo(() => {
    return value.filter((id) => !metaMap[id]).join(",");
  }, [value, metaMap]);

  useEffect(() => {
    if (!missingIdsKey) return;
    let cancelled = false;

    fetch(`/api/search?ids=${encodeURIComponent(missingIdsKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.posts) return;
        setMetaMap((prev) => {
          const next = { ...prev };
          for (const p of data.posts as PostPickerItem[]) {
            next[p.id] = p;
          }
          return next;
        });
      })
      .catch(() => {
        // Ignore transient errors
      });

    return () => {
      cancelled = true;
    };
  }, [missingIdsKey]);

  // Search posts (debounced) when typing or on initial focus/open
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=12`, {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const list = (data?.posts || []) as PostPickerItem[];
          setResults(list);
          setMetaMap((prev) => {
            const next = { ...prev };
            for (const p of list) {
              next[p.id] = p;
            }
            return next;
          });
        })
        .catch(() => {
          // Ignore abort
        })
        .finally(() => {
          setLoading(false);
        });
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const selectedSet = useMemo(() => new Set(value), [value]);

  const handleAdd = (post: PostPickerItem) => {
    if (selectedSet.has(post.id)) return;
    setMetaMap((prev) => ({ ...prev, [post.id]: post }));
    onChange([...value, post.id]);
  };

  const handleRemove = (id: number) => {
    onChange(value.filter((item) => item !== id));
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <VStack gap={3} width="100%">
      <TextInput
        type="search"
        label={label}
        description={description}
        placeholder={placeholder}
        startIcon="search"
        hasClear
        isLoading={loading}
        value={query}
        onChange={(val) => setQuery(val)}
        width="100%"
      />

      {/* Search Results */}
      {query.trim().length > 0 && (
        <Card padding={1} className="w-full max-h-56 overflow-y-auto">
          {results.length > 0 ? (
            <List density="compact" hasDividers edge="padded">
              {results.map((post) => {
                const isSelected = selectedSet.has(post.id);
                return (
                  <ListItem
                    key={post.id}
                    label={post.title || `未命名 (#${post.id})`}
                    description={`#${post.id}`}
                    endContent={
                      <HStack gap={1.5} vAlign="center">
                        {post.type ? (
                          <Badge
                            variant="neutral"
                            label={TYPE_LABELS[post.type] || post.type}
                          />
                        ) : null}
                        <IconButton
                          size="sm"
                          variant={isSelected ? "ghost" : "secondary"}
                          label={isSelected ? "已添加" : "添加"}
                          isDisabled={isSelected}
                          icon={<Plus className="size-3.5" />}
                          onClick={() => handleAdd(post)}
                        />
                      </HStack>
                    }
                  />
                );
              })}
            </List>
          ) : !loading ? (
            <VStack padding={3}>
              <Text type="supporting" color="secondary">
                未找到匹配的文章
              </Text>
            </VStack>
          ) : null}
        </Card>
      )}

      {/* Selected Ordered List */}
      {value.length > 0 ? (
        <Card padding={1} className="w-full">
          <List density="compact" hasDividers edge="padded">
            {value.map((id, idx) => {
              const info = metaMap[id];
              return (
                <ListItem
                  key={id}
                  label={info?.title || `文章 #${id}`}
                  description={`#${id}`}
                  endContent={
                    <HStack gap={1} vAlign="center">
                      {info?.type ? (
                        <Badge
                          variant="neutral"
                          label={TYPE_LABELS[info.type] || info.type}
                        />
                      ) : null}
                      <IconButton
                        size="sm"
                        variant="ghost"
                        label="上移"
                        isDisabled={idx === 0}
                        icon={<ArrowUp className="size-3.5" />}
                        onClick={() => handleMove(idx, -1)}
                      />
                      <IconButton
                        size="sm"
                        variant="ghost"
                        label="下移"
                        isDisabled={idx === value.length - 1}
                        icon={<ArrowDown className="size-3.5" />}
                        onClick={() => handleMove(idx, 1)}
                      />
                      <IconButton
                        size="sm"
                        variant="ghost"
                        label="移除"
                        icon={<X className="size-3.5" />}
                        onClick={() => handleRemove(id)}
                      />
                    </HStack>
                  }
                />
              );
            })}
          </List>
        </Card>
      ) : (
        <Text type="supporting" color="secondary">
          尚未选择文章
        </Text>
      )}
    </VStack>
  );
}
