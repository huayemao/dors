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
import { useThemeMode } from "@/components/AstryxProvider";
import { LayoutDashboard, Moon, Sun } from "lucide-react";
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
    />
  );
}

export const Nav = ({
  resourceItems = [],
  simple = false,
  className,
  isAuthenticated = false,
}: {
  resourceItems?: {
    title: string;
    subtitle: string;
    url: string;
  }[];
  className?: string;
  simple?: boolean;
  isAuthenticated?: boolean;
}) => {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { mode, toggleMode } = useThemeMode();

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

  const isDark = mounted && mode === "dark";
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
            {isAuthenticated && (
              <IconButton
                label="管理后台"
                tooltip="进入管理后台"
                variant="ghost"
                size="sm"
                href="/admin"
                icon={<Icon icon={LayoutDashboard} />}
              />
            )}
            <IconButton
              label={themeLabel}
              tooltip={themeLabel}
              variant="ghost"
              size="sm"
              icon={<Icon icon={isDark ? Sun : Moon} />}
              onClick={() => toggleMode()}
            />
          </HStack>
        }
      />
      <SearchPanel
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        initialAuthenticated={isAuthenticated}
      />
    </>
  );
};
