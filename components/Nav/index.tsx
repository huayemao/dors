"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  useTopNavRenderMode,
} from "@astryxdesign/core/TopNav";
import { HStack } from "@astryxdesign/core/HStack";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { useColorMode } from "@glint-ui/react";
import { Moon, Sun } from "lucide-react";
import { DorsBrandMark } from "./Logo";
import { SearchPanel } from "./SearchPanel";

const MENU_ITEMS = [
  { title: "主页", href: "/" },
  { title: "博客", href: "/posts" },
  { title: "知识库", href: "/books" },
  { title: "工作台", href: "/apps" },
  { title: "集萃", href: "/collection" },
  { title: "友链", href: "/friends" },
  { title: "关于", href: "/about" },
] as const;

function isRouteActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ResponsiveNavHeading() {
  const renderMode = useTopNavRenderMode();
  if (renderMode === "drawer") {
    return null;
  }

  return (
    <TopNavHeading
      logo={<DorsBrandMark size={28} />}
      logoLabel="花野猫的数字花园"
      headingHref="/"
      menu={
        <List density="compact" edge="padded">
          <ListItem
            label="工作台"
            description="常用在线工具与本地微应用"
            href="/apps"
          />
          <ListItem
            label="导航页"
            description="数字花园小径与精选站点索引"
            href="/navigation"
          />
        </List>
      }
    />
  );
}

export const Nav = ({
  resourceItems = [],
  simple = false,
  className,
}: {
  resourceItems?: {
    title: string;
    subtitle: string;
    url: string;
  }[];
  className?: string;
  simple?: boolean;
}) => {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { colorMode, toggle } = useColorMode();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isDark = mounted && String(colorMode?.value) === "dark";
  const themeLabel = isDark ? "切换到浅色模式" : "切换到深色模式";

  void resourceItems;
  void simple;
  void className;

  return (
    <>
      <TopNav
        label="主导航"
        heading={<ResponsiveNavHeading />}
        centerContent={
          <>
            {MENU_ITEMS.map((item) => (
              <TopNavItem
                key={item.href}
                label={item.title}
                href={item.href}
                isSelected={isRouteActive(pathname, item.href)}
              />
            ))}
          </>
        }
        endContent={
          <HStack gap={1} vAlign="center">
            <IconButton
              label="搜索文章或标签"
              tooltip="搜索 (Ctrl+K)"
              variant="ghost"
              size="sm"
              icon={<Icon icon="search" />}
              onClick={() => setIsSearchOpen(true)}
            />
            <IconButton
              label={themeLabel}
              tooltip={themeLabel}
              variant="ghost"
              size="sm"
              icon={<Icon icon={isDark ? Sun : Moon} />}
              onClick={() => toggle()}
            />
          </HStack>
        }
      />
      <SearchPanel
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
};
