"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Lock } from "lucide-react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Section } from "@astryxdesign/core/Section";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { Switch } from "@astryxdesign/core/Switch";
import { Badge } from "@astryxdesign/core/Badge";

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
}

interface SearchResult {
  posts: Post[];
  tags: Tag[];
}

export const SearchPanel = ({ isOpen, onClose }: SearchPanelProps) => {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<SearchResult>({ posts: [], tags: [] });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [includeProtected, setIncludeProtected] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authHint, setAuthHint] = useState<string | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const userToggledRef = useRef<boolean>(false);

  useEffect(() => {
    setPortalRoot(document.getElementById("dors-portal-root") || document.body);
  }, []);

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
        setAuthHint(null);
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

  const handleToggleProtected = async (checked: boolean) => {
    setAuthHint(null);
    if (!checked) {
      userToggledRef.current = true;
      setIncludeProtected(false);
      return;
    }

    if (isAuthenticated) {
      userToggledRef.current = true;
      setIncludeProtected(true);
      return;
    }

    setAuthLoading(true);
    try {
      const response = await fetch("/api/auth/session", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (response.ok) {
        userToggledRef.current = true;
        setIsAuthenticated(true);
        setIncludeProtected(true);
      } else {
        setIsAuthenticated(false);
        setIncludeProtected(false);
        setAuthHint("未完成认证，当前仅搜索公开内容");
      }
    } catch {
      setIsAuthenticated(false);
      setIncludeProtected(false);
      setAuthHint("认证请求失败，请稍后重试");
    } finally {
      setAuthLoading(false);
    }
  };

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

  if (!portalRoot) {
    return null;
  }

  return createPortal(
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={560}
      padding={4}
    >
      <VStack gap={4} className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title="搜索数字花园"
          subtitle="检索文章标题、正文摘要与主题标签"
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        />

        <VStack gap={2} width="100%">
          <TextInput
            type="search"
            label="搜索关键词"
            isLabelHidden
            placeholder="输入关键词搜索文章或标签..."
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

          <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
            <Switch
              size="sm"
              label={isAuthenticated ? "包含私密文章" : "解锁并包含私密文章"}
              value={isProtectedEnabled}
              isLoading={authLoading}
              onChange={(checked) => {
                void handleToggleProtected(checked);
              }}
            />
            <Text type="supporting" color="secondary">
              {authHint
                ? authHint
                : isProtectedEnabled
                  ? "已认证 · 包含私密文章"
                  : isAuthenticated
                    ? "已认证 · 仅公开文章"
                    : "当前仅搜索公开文章"}
            </Text>
          </HStack>
        </VStack>

        {!hasQuery ? (
          <Section variant="muted" padding={4}>
            <EmptyState
              isCompact
              icon={<Icon icon="search" size="lg" color="secondary" />}
              title="输入关键词开始探索"
              description="支持按技术主题、工具名称、读书笔记或标签快速定位。"
            />
          </Section>
        ) : !loading && !error && !hasResults ? (
          <Section variant="muted" padding={4}>
            <EmptyState
              isCompact
              title="没有找到匹配的内容"
              description="可以尝试更换关键词，或直接浏览博客与知识库目录。"
            />
          </Section>
        ) : (
          <VStack gap={4} isScrollable maxWidth="100%" className="min-h-0 flex-1 pr-1">
            {results.posts.length > 0 && (
              <VStack gap={1.5}>
                <Text type="label" color="secondary">
                  文章 ({results.posts.length})
                </Text>
                <List density="compact" hasDividers edge="outset">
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
    </Dialog>,
    portalRoot
  );
};
