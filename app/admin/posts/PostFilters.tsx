"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HStack } from "@astryxdesign/core/HStack";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { PostSearch } from "@/components/PostSearch";

export interface CategoryFilterOption {
  id: number;
  name: string | null;
  hidden?: boolean;
}

interface PostFiltersProps {
  categories: CategoryFilterOption[];
  activeCategory: string;
  activeProtected: string;
  activeFeatured: string;
  activeSort: string;
}

const PROTECTED_OPTIONS = [
  { value: "all", label: "全部权限" },
  { value: "public", label: "公开" },
  { value: "protected", label: "私密 (Protected)" },
];

const FEATURED_OPTIONS = [
  { value: "all", label: "全部精选状态" },
  { value: "featured", label: "仅精选" },
  { value: "normal", label: "非精选" },
];

const SORT_OPTIONS = [
  { value: "updated_desc", label: "最近更新" },
  { value: "updated_asc", label: "最早更新" },
  { value: "created_desc", label: "最新创建" },
  { value: "created_asc", label: "最早创建" },
  { value: "id_desc", label: "ID 降序" },
  { value: "id_asc", label: "ID 升序" },
];

export function PostFilters({
  categories,
  activeCategory,
  activeProtected,
  activeFeatured,
  activeSort,
}: PostFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoryOptions = useMemo(() => {
    const base: Array<
      | { value: string; label: string }
      | { type: "divider" }
    > = [
      { value: "all", label: "全部分类" },
      { value: "uncategorized", label: "未分类" },
    ];

    if (categories.length > 0) {
      base.push({ type: "divider" });
      for (const cat of categories) {
        const name = cat.name || `分类 #${cat.id}`;
        base.push({
          value: String(cat.id),
          label: cat.hidden ? `${name}（隐藏）` : name,
        });
      }
    }

    return base;
  }, [categories]);

  const updateParam = (key: string, value: string | null, defaultVal: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (!value || value === defaultVal) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/admin/posts?${qs}` : "/admin/posts");
  };

  const hasActiveFilters = Boolean(
    searchParams?.get("search") ||
      activeCategory !== "all" ||
      activeProtected !== "all" ||
      activeFeatured !== "all" ||
      activeSort !== "updated_desc"
  );

  const handleReset = () => {
    const params = new URLSearchParams();
    const currentType = searchParams?.get("type");
    if (currentType) {
      params.set("type", currentType);
    }
    const qs = params.toString();
    router.push(qs ? `/admin/posts?${qs}` : "/admin/posts");
  };

  return (
    <HStack gap={2} vAlign="center" wrap="wrap">
      <PostSearch />

      <Selector
        label="按分类筛选"
        isLabelHidden
        width={172}
        hasSearch
        searchPlaceholder="搜索分类…"
        options={categoryOptions}
        value={activeCategory}
        onChange={(val) => updateParam("category", val, "all")}
      />

      <Selector
        label="按访问权限筛选"
        isLabelHidden
        width={148}
        options={PROTECTED_OPTIONS}
        value={activeProtected}
        onChange={(val) => updateParam("protected", val, "all")}
      />

      <Selector
        label="按精选状态筛选"
        isLabelHidden
        width={140}
        options={FEATURED_OPTIONS}
        value={activeFeatured}
        onChange={(val) => updateParam("featured", val, "all")}
      />

      <Selector
        label="排序方式"
        isLabelHidden
        width={132}
        options={SORT_OPTIONS}
        value={activeSort}
        onChange={(val) => updateParam("sort", val, "updated_desc")}
      />

      {hasActiveFilters ? (
        <Button
          label="重置筛选"
          variant="ghost"
          size="sm"
          onClick={handleReset}
        />
      ) : null}
    </HStack>
  );
}
