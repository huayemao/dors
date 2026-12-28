"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TextInput } from "@astryxdesign/core/TextInput";

export function PostSearch() {
  const router = useRouter();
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
    router.push(`?${params.toString()}`);
  };

  return (
    <TextInput
      type="search"
      label="搜索文章"
      isLabelHidden
      placeholder="搜索文章标题、内容或摘要..."
      startIcon="search"
      hasClear
      width={360}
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
