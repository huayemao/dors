"use client";

import { useEffect, useState } from "react";
import { useRouter, useSelectedLayoutSegments } from "next/navigation";
import { AppShell } from "@astryxdesign/core/AppShell";
import {
  SideNav,
  SideNavHeading,
  SideNavSection,
  SideNavItem,
} from "@astryxdesign/core/SideNav";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack } from "@astryxdesign/core/HStack";
import { useThemeMode } from "@/components/AstryxProvider";
import {
  FileText,
  Folder,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Moon,
  PanelBottom,
  Plus,
  Settings,
  Sun,
  Tags,
  Wrench,
  ExternalLink,
} from "lucide-react";
import { DorsBrandMark } from "@/components/Nav/Logo";

const CONTENT_NAV_ITEMS = [
  { label: "概览", href: "/admin", segment: "", icon: LayoutDashboard },
  { label: "文章管理", href: "/admin/posts", segment: "posts", icon: FileText },
  { label: "常青圃卡片", href: "/admin/evergreen", segment: "evergreen", icon: LayoutGrid },
  { label: "小工具管理", href: "/admin/tools", segment: "tools", icon: Wrench },
  { label: "分类管理", href: "/admin/categories", segment: "categories", icon: FolderOpen },
  { label: "标签管理", href: "/admin/tags", segment: "tags", icon: Tags },
  { label: "文件管理", href: "/admin/files", segment: "files", icon: Folder },
] as const;

const SYSTEM_NAV_ITEMS = [
  { label: "页脚设置", href: "/admin/footer", segment: "footer", icon: PanelBottom },
  { label: "站点设置", href: "/admin/settings", segment: "settings", icon: Settings },
] as const;

export const AdminMenu = () => {
  const segs = useSelectedLayoutSegments() || [];
  const activeSegment = segs[0] || "";

  return (
    <>
      <SideNavSection title="内容管理">
        {CONTENT_NAV_ITEMS.map((item) => (
          <SideNavItem
            key={item.href}
            label={item.label}
            href={item.href}
            icon={<Icon icon={item.icon} size="sm" />}
            isSelected={activeSegment === item.segment}
          />
        ))}
      </SideNavSection>

      <SideNavSection title="站点配置">
        {SYSTEM_NAV_ITEMS.map((item) => (
          <SideNavItem
            key={item.href}
            label={item.label}
            href={item.href}
            icon={<Icon icon={item.icon} size="sm" />}
            isSelected={activeSegment === item.segment}
          />
        ))}
      </SideNavSection>
    </>
  );
};

export const Nav = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { mode, toggleMode } = useThemeMode();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
    router.refresh();
  };

  const isDark = mounted && mode === "dark";
  const themeLabel = isDark ? "切换到浅色模式" : "切换到深色模式";

  return (
    <AppShell
      height="fill"
      variant="elevated"
      contentPadding={6}
      sideNav={
        <SideNav
          aria-label="后台导航"
          collapsible={{ buttonLabel: "折叠侧边栏" }}
          header={
            <SideNavHeading
              icon={<DorsBrandMark size={24} />}
              heading="Dors 管理后台"
              subheading="花野猫的数字花园"
              headingHref="/admin"
            />
          }
          topContent={
            <Button
              label="创建文章"
              variant="primary"
              width="100%"
              href="/admin/posts/create"
              icon={<Icon icon={Plus} size="sm" />}
            />
          }
          footerIcons={
            <HStack gap={1} vAlign="center" justify="between" width="100%">
              <Button
                label="返回前台"
                variant="ghost"
                size="sm"
                href="/"
                icon={<Icon icon={ExternalLink} size="sm" />}
              />
              <HStack gap={1} vAlign="center">
                <IconButton
                  label="修改密码"
                  tooltip="账号安全与密码修改"
                  variant="ghost"
                  size="sm"
                  href="/admin/settings?tab=security"
                  icon={<Icon icon={KeyRound} size="sm" />}
                />
                <IconButton
                  label={themeLabel}
                  tooltip={themeLabel}
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={isDark ? Sun : Moon} />}
                  onClick={() => toggleMode()}
                />
                <IconButton
                  label="退出登录"
                  tooltip="退出登录"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={LogOut} size="sm" />}
                  onClick={handleLogout}
                />
              </HStack>
            </HStack>
          }
        >
          <AdminMenu />
        </SideNav>
      }
    >
      {children}
    </AppShell>
  );
};
