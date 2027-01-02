"use client";

import React, { useState, useEffect, useRef } from "react";
import { Lock, X } from "lucide-react";
import { Dialog } from "@astryxdesign/core/Dialog";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Section } from "@astryxdesign/core/Section";
import { List, ListItem } from "@astryxdesign/core/List";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Icon } from "@astryxdesign/core/Icon";
import { Switch } from "@astryxdesign/core/Switch";
import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";

type Post = {
  id: number;
  title: string | null;
  slug: string | null;
  protected?: boolean;
  type?: string;
};

type Tag = {
  id: number;
  name: string | null;
};

interface SearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
  initialAuthenticated?: boolean;
}

interface SearchResult {
  posts: Post[];
  tags: Tag[];
}

export const SearchPanel = ({
  isOpen,
  onClose,
  initialAuthenticated = false,
}: SearchPanelProps) => {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<SearchResult>({ posts: [], tags: [] });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    initialAuthenticated
  );
  const [includeProtected, setIncludeProtected] = useState<boolean>(true);
  const userToggledRef = useRef<boolean>(false);

  useEffect(() => {
    setIsAuthenticated(initialAuthenticated);
  }, [initialAuthenticated]);

  // Check current authentication status whenever the search dialog opens
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    fetch("/api/auth/session", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const authed = Boolean(data.authenticated);
        setIsAuthenticated(authed);
        if (authed && !userToggledRef.current) {
          setIncludeProtected(true);
        }
      })
      .catch(() => {
        // Ignore transient session check errors
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ posts: [], tags: [] });
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: trimmed,
            includeProtected,
          }),
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (typeof data.authenticated === "boolean") {
          setIsAuthenticated(data.authenticated);
          if (data.authenticated && !userToggledRef.current) {
            setIncludeProtected(true);
          }
        }
        setResults({
          posts: data.posts || [],
          tags: data.tags || [],
        });
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setError("搜索请求失败，请稍后再试。");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isAuthenticated, includeProtected]);

  const hasQuery = query.trim().length > 0;
  const hasResults = results.posts.length > 0 || results.tags.length > 0;
  const isProtectedEnabled = isAuthenticated && includeProtected;

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={580}
      maxHeight="82dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1">
        <HStack justify="between" vAlign="start" gap={3} width="100%">
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Text type="large" weight="semibold">
              搜索数字花园
            </Text>
            <Text type="supporting" color="secondary">
              检索文章标题、正文摘要与主题标签
            </Text>
          </VStack>
          <IconButton
            size="sm"
            variant="ghost"
            label="关闭搜索"
            icon={<X className="size-4" />}
            onClick={() => onClose()}
          />
        </HStack>

        <Divider />

        <VStack gap={3} width="100%">
          <TextInput
            type="search"
            label="搜索关键词"
            isLabelHidden
            placeholder="输入关键词搜索文章或标签…"
            startIcon="search"
            hasClear
            hasAutoFocus
            enterKeyHint="search"
            width="100%"
            isLoading={loading}
            value={query}
            onChange={(val) => setQuery(val)}
            status={error ? { type: "error", message: error } : undefined}
            statusVariant="detached"
          />

          {isAuthenticated ? (
            <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
              <Switch
                size="sm"
                label="包含私密文章"
                value={isProtectedEnabled}
                onChange={(checked) => {
                  userToggledRef.current = true;
                  setIncludeProtected(checked);
                }}
              />
              <Text type="supporting" color="secondary">
                管理员已登录
              </Text>
            </HStack>
          ) : (
            <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
              <Text type="supporting" color="secondary">
                当前仅检索公开内容
              </Text>
              <Link
                href="/login"
                type="supporting"
                color="secondary"
                onClick={() => onClose()}
              >
                管理员登录
              </Link>
            </HStack>
          )}
        </VStack>

        <Divider />

        {!hasQuery ? (
          <Section variant="muted" padding={4}>
            <VStack gap={2} padding={4} hAlign="center" vAlign="center" width="100%">
              <Icon icon="search" size="lg" color="secondary" />
              <VStack gap={0.5} hAlign="center" maxWidth={360}>
                <Text type="label" weight="semibold" justify="center">
                  输入关键词开始探索
                </Text>
                <Text type="supporting" color="secondary" justify="center">
                  支持按技术主题、工具名称、读书笔记或标签快速定位。
                </Text>
              </VStack>
            </VStack>
          </Section>
        ) : !loading && !error && !hasResults ? (
          <Section variant="muted" padding={4}>
            <VStack gap={2} padding={4} hAlign="center" vAlign="center" width="100%">
              <VStack gap={0.5} hAlign="center" maxWidth={360}>
                <Text type="label" weight="semibold" justify="center">
                  没有找到匹配的内容
                </Text>
                <Text type="supporting" color="secondary" justify="center">
                  可以尝试更换关键词，或直接浏览博客与知识库目录。
                </Text>
              </VStack>
            </VStack>
          </Section>
        ) : (
          <VStack gap={4} isScrollable width="100%" className="min-h-0 flex-1 pr-1">
            {results.posts.length > 0 && (
              <VStack gap={1.5} width="100%">
                <Text type="label" color="secondary">
                  文章 ({results.posts.length})
                </Text>
                <List density="compact" hasDividers edge="padded">
                  {results.posts.map((post) => (
                    <ListItem
                      key={post.id}
                      label={post.title || `未命名 (#${post.id})`}
                      href={
                        post.protected
                          ? `/protected/${post.id}`
                          : `/posts/${post.slug || post.id}`
                      }
                      onClick={() => onClose()}
                      endContent={
                        <HStack gap={1.5} vAlign="center">
                          {post.protected ? (
                            <Badge
                              variant="warning"
                              label="私密"
                              icon={<Icon icon={Lock} size="xsm" />}
                            />
                          ) : null}
                          <Icon icon="chevronRight" size="sm" color="secondary" />
                        </HStack>
                      }
                    />
                  ))}
                </List>
              </VStack>
            )}

            {results.tags.length > 0 && (
              <VStack gap={2}>
                <Text type="label" color="secondary">
                  标签 ({results.tags.length})
                </Text>
                <HStack gap={1.5} wrap="wrap">
                  {results.tags.map((tag) => (
                    <Token
                      key={tag.id}
                      label={tag.name || `#${tag.id}`}
                      href={`/tags/${tag.id}`}
                      onClick={() => onClose()}
                    />
                  ))}
                </HStack>
              </VStack>
            )}
          </VStack>
        )}
      </VStack>
    </Dialog>
  );
};
