"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { TabList, Tab } from "@astryxdesign/core/TabList";

export const POST_TYPE_TABS = [
  { label: "全部", value: "all" },
  { label: "文章", value: "normal" },
  { label: "知识库", value: "book" },
  { label: "数据表", value: "database" },
  { label: "小工具", value: "tool" },
  { label: "页面", value: "page" },
  { label: "合集", value: "collection" },
  { label: "日记", value: "diary-collection" },
] as const;

export function PostTypeTabs({ activeType }: { activeType: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleTabChange = (next: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (next === "all") {
      params.delete("type");
    } else {
      params.set("type", next);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/admin/posts?${qs}` : "/admin/posts");
  };

  return (
    <TabList
      value={activeType}
      hasDivider
      edge="outset"
      onChange={handleTabChange}
    >
      {POST_TYPE_TABS.map((tab) => (
        <Tab key={tab.value} value={tab.value} label={tab.label} />
      ))}
    </TabList>
  );
}
