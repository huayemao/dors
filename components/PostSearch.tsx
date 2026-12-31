"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TextInput } from "@astryxdesign/core/TextInput";

export function PostSearch({ width = 260 }: { width?: number | string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");

  useEffect(() => {
    setSearchTerm(searchParams.get("search") || "");
  }, [searchParams]);

  const applySearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <TextInput
      type="search"
      label="搜索文章"
      isLabelHidden
      placeholder="搜索标题、ID、Slug 或内容..."
      startIcon="search"
      hasClear
      width={width}
      enterKeyHint="search"
      value={searchTerm}
      onChange={(val) => {
        setSearchTerm(val);
        if (!val) {
          applySearch("");
        }
      }}
      onEnter={() => applySearch(searchTerm)}
    />
  );
}
