"use client";

import React, { useEffect, useMemo, useState, type ReactElement } from "react";
import NextLink from "next/link";
import { ExternalLink } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { TextInput } from "@astryxdesign/core/TextInput";
import { List, ListItem } from "@astryxdesign/core/List";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { filterEmptyLines } from "@/lib/mdx/filterEmptyLines";

interface NavLinkEntry {
  title: string;
  href: string;
  description?: string;
}

interface NavSubGroup {
  id: string;
  title: string;
  links: NavLinkEntry[];
}

interface NavCategory {
  id: string;
  title: string;
  links: NavLinkEntry[];
  subGroups: NavSubGroup[];
}

function getNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getNodeText).join("");
  }
  if (React.isValidElement(node)) {
    return getNodeText((node as ReactElement<any>).props?.children);
  }
  return "";
}

function getTagName(el: ReactElement<any>): string {
  if (typeof el.type === "string") {
    return el.type.toLowerCase();
  }
  const displayName = (el.type as any)?.displayName || (el.type as any)?.name;
  return typeof displayName === "string" ? displayName.toLowerCase() : "";
}

function extractLinkFromNode(node: React.ReactNode): NavLinkEntry | null {
  if (!React.isValidElement(node)) return null;
  const el = node as ReactElement<any>;

  if (getTagName(el) === "a" && el.props?.href) {
    const title = getNodeText(el.props.children).trim();
    const href = String(el.props.href).trim();
    const description =
      typeof el.props.title === "string" && el.props.title.trim()
        ? el.props.title.trim()
        : undefined;
    if (title && href) {
      return { title, href, description };
    }
  }

  const children = React.Children.toArray(el.props?.children);
  for (const child of children) {
    const found = extractLinkFromNode(child);
    if (found) return found;
  }

  return null;
}

function extractLinksFromList(listEl: ReactElement<any>): NavLinkEntry[] {
  const items = filterEmptyLines(React.Children.toArray(listEl.props?.children));
  const links: NavLinkEntry[] = [];
  for (const item of items) {
    const link = extractLinkFromNode(item);
    if (link) links.push(link);
  }
  return links;
}

function makeAnchorId(text: string, index: number): string {
  const clean = text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fa5_-]/g, "");
  return `nav-${clean || "section"}-${index}`;
}

function parseNavCategories(children: React.ReactNode): NavCategory[] {
  const nodes = React.Children.toArray(children);
  const categories: NavCategory[] = [];
  let currentCat: NavCategory | null = null;
  let currentSub: NavSubGroup | null = null;
  let catCounter = 0;
  let subCounter = 0;

  const ensureCategory = (): NavCategory => {
    if (!currentCat) {
      currentCat = {
        id: makeAnchorId("未分类", catCounter++),
        title: "常用链接",
        links: [],
        subGroups: [],
      };
      categories.push(currentCat);
    }
    return currentCat;
  };

  for (const node of nodes) {
    if (!React.isValidElement(node)) continue;
    const el = node as ReactElement<any>;
    const tag = getTagName(el);

    if (tag === "h1" || tag === "h2") {
      const title = getNodeText(el.props?.children).trim();
      if (!title) continue;
      currentCat = {
        id: makeAnchorId(title, catCounter++),
        title,
        links: [],
        subGroups: [],
      };
      currentSub = null;
      categories.push(currentCat);
      continue;
    }

    if (tag === "h3" || tag === "h4") {
      const title = getNodeText(el.props?.children).trim();
      if (!title) continue;
      const cat = ensureCategory();
      currentSub = {
        id: makeAnchorId(`${cat.title}-${title}`, subCounter++),
        title,
        links: [],
      };
      cat.subGroups.push(currentSub);
      continue;
    }

    if (tag === "ul" || tag === "ol") {
      const links = extractLinksFromList(el);
      if (links.length === 0) continue;
      const cat = ensureCategory();
      if (currentSub) {
        currentSub.links.push(...links);
      } else {
        cat.links.push(...links);
      }
      continue;
    }

    if (tag === "p") {
      const link = extractLinkFromNode(el);
      if (link) {
        const cat = ensureCategory();
        if (currentSub) {
          currentSub.links.push(link);
        } else {
          cat.links.push(link);
        }
      }
      continue;
    }

    // Handle nested NavList wrapper if present
    if (tag === "navlist") {
      const inner = React.Children.toArray(el.props?.children);
      for (const innerNode of inner) {
        if (React.isValidElement(innerNode)) {
          const links = extractLinksFromList(innerNode as ReactElement<any>);
          if (links.length > 0) {
            const cat = ensureCategory();
            if (currentSub) {
              currentSub.links.push(...links);
            } else {
              cat.links.push(...links);
            }
          }
        }
      }
    }
  }

  return categories.filter(
    (c) =>
      c.links.length > 0 || c.subGroups.some((sg) => sg.links.length > 0)
  );
}

function getHostname(href: string): string {
  if (!href.startsWith("http://") && !href.startsWith("https://")) {
    return "";
  }
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

function countCategoryLinks(cat: NavCategory): number {
  return (
    cat.links.length +
    cat.subGroups.reduce((sum, sg) => sum + sg.links.length, 0)
  );
}

function NavLinkCard({ entry }: { entry: NavLinkEntry }) {
  const external = isExternalHref(entry.href);
  const subtitle = entry.description || getHostname(entry.href);

  const inner = (
    <div className="group flex items-start justify-between gap-2 rounded-[var(--radius-element,8px)] border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-background-muted)]">
      <div className="min-w-0 flex-1 flex flex-col gap-0.5">
        <span className="text-sm font-medium text-[var(--color-text-primary)] truncate">
          {entry.title}
        </span>
        {subtitle ? (
          <span className="text-xs text-[var(--color-text-secondary)] truncate">
            {subtitle}
          </span>
        ) : null}
      </div>
      {external ? (
        <ExternalLink className="size-3.5 shrink-0 mt-0.5 text-[var(--color-text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity" />
      ) : null}
    </div>
  );

  if (external || entry.href.startsWith("chrome://")) {
    return (
      <a
        href={entry.href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="block no-underline"
      >
        {inner}
      </a>
    );
  }

  return (
    <NextLink
      href={entry.href}
      prefetch={
        entry.href.startsWith("/protected") || entry.href.startsWith("/notes")
          ? false
          : undefined
      }
      className="block no-underline"
    >
      {inner}
    </NextLink>
  );
}

export function NavDirectory({ children }: { children?: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string>("");

  const categories = useMemo(() => parseNavCategories(children), [children]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return categories;

    const matchesLink = (link: NavLinkEntry, catTitle: string, subTitle?: string) => {
      return (
        link.title.toLowerCase().includes(normalizedQuery) ||
        (link.description || "").toLowerCase().includes(normalizedQuery) ||
        link.href.toLowerCase().includes(normalizedQuery) ||
        catTitle.toLowerCase().includes(normalizedQuery) ||
        (subTitle || "").toLowerCase().includes(normalizedQuery)
      );
    };

    return categories
      .map((cat) => {
        const directLinks = cat.links.filter((l) => matchesLink(l, cat.title));
        const subGroups = cat.subGroups
          .map((sg) => ({
            ...sg,
            links: sg.links.filter((l) => matchesLink(l, cat.title, sg.title)),
          }))
          .filter((sg) => sg.links.length > 0);

        return {
          ...cat,
          links: directLinks,
          subGroups,
        };
      })
      .filter((cat) => cat.links.length > 0 || cat.subGroups.length > 0);
  }, [categories, normalizedQuery]);

  const totalLinks = useMemo(
    () =>
      filteredCategories.reduce((sum, cat) => sum + countCategoryLinks(cat), 0),
    [filteredCategories]
  );

  // Track active section while scrolling
  useEffect(() => {
    if (filteredCategories.length === 0) return;
    if (!activeId) {
      setActiveId(filteredCategories[0].id);
    }

    const elements = filteredCategories
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [filteredCategories, activeId]);

  const scrollToCategory = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className="not-prose w-full flex flex-col lg:flex-row gap-8 items-start">
      {/* Desktop Sticky Category Sidebar */}
      <aside className="hidden lg:flex flex-col gap-3 w-[220px] shrink-0 sticky top-[calc(var(--appshell-header-height,64px)+24px)] self-start max-h-[calc(100dvh-var(--appshell-header-height,64px)-48px)] overflow-y-auto pr-1">
        <Text type="label" color="secondary" display="block">
          导航分类
        </Text>
        <List density="compact" edge="padded">
          {filteredCategories.map((cat) => (
            <ListItem
              key={cat.id}
              label={cat.title}
              isSelected={activeId === cat.id}
              onClick={() => scrollToCategory(cat.id)}
              endContent={
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {countCategoryLinks(cat)}
                </Text>
              }
            />
          ))}
        </List>
      </aside>

      {/* Main Directory Area */}
      <VStack gap={5} width="100%" className="min-w-0 flex-1">
        {/* Search Bar */}
        <HStack justify="between" vAlign="center" wrap="wrap" gap={3} width="100%">
          <div className="flex-1 min-w-[220px] max-w-lg">
            <TextInput
              type="search"
              label="搜索导航链接"
              isLabelHidden
              startIcon="search"
              hasClear
              placeholder="搜索站点名称、描述、域名或分类…"
              value={query}
              onChange={(val) => setQuery(val)}
              width="100%"
            />
          </div>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {filteredCategories.length} 个分类 · {totalLinks} 个链接
          </Text>
        </HStack>

        {/* Mobile Category Quick Jump */}
        {filteredCategories.length > 0 && (
          <div className="lg:hidden w-full overflow-x-auto pb-1">
            <HStack gap={1.5} wrap="nowrap">
              {filteredCategories.map((cat) => (
                <Button
                  key={cat.id}
                  size="sm"
                  variant={activeId === cat.id ? "primary" : "secondary"}
                  label={cat.title}
                  onClick={() => scrollToCategory(cat.id)}
                />
              ))}
            </HStack>
          </div>
        )}

        {/* Categories */}
        {filteredCategories.length === 0 ? (
          <EmptyState
            isCompact
            title="未找到匹配的导航链接"
            description="试试更换关键词，或清空搜索查看全部收藏站点。"
            actions={
              <Button
                size="sm"
                variant="secondary"
                label="清空搜索"
                onClick={() => setQuery("")}
              />
            }
          />
        ) : (
          <VStack gap={4} width="100%">
            {filteredCategories.map((cat) => (
              <section
                key={cat.id}
                id={cat.id}
                className="w-full scroll-mt-24"
              >
                <Card padding={5} className="w-full">
                  <VStack gap={4} width="100%">
                    <HStack justify="between" vAlign="center" width="100%">
                      <Heading level={2}>{cat.title}</Heading>
                      <Text
                        type="supporting"
                        color="secondary"
                        hasTabularNumbers
                      >
                        {countCategoryLinks(cat)} 项
                      </Text>
                    </HStack>

                    {cat.links.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5 w-full">
                        {cat.links.map((link, idx) => (
                          <NavLinkCard
                            key={`${cat.id}-${link.href}-${idx}`}
                            entry={link}
                          />
                        ))}
                      </div>
                    )}

                    {cat.subGroups.map((sg, sgIdx) => (
                      <VStack key={sg.id} gap={2} width="100%">
                        {(cat.links.length > 0 || sgIdx > 0) && <Divider />}
                        <Text type="label" color="secondary" display="block">
                          {sg.title}
                        </Text>
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5 w-full">
                          {sg.links.map((link, idx) => (
                            <NavLinkCard
                              key={`${sg.id}-${link.href}-${idx}`}
                              entry={link}
                            />
                          ))}
                        </div>
                      </VStack>
                    ))}
                  </VStack>
                </Card>
              </section>
            ))}
          </VStack>
        )}
      </VStack>
    </div>
  );
}
