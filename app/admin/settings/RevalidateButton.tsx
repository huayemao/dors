"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";

export function RevalidateButton() {
  const [loadingHome, setLoadingHome] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);

  const revalidateHome = async () => {
    setLoadingHome(true);
    try {
      await Promise.all([
        fetch("/api/revalidate?path=/"),
        fetch("/api/revalidate?path=/(home)"),
      ]);
      toast.success("已触发首页重新渲染");
    } catch {
      toast.error("首页缓存清理失败");
    } finally {
      setLoadingHome(false);
    }
  };

  const revalidatePosts = async () => {
    setLoadingPosts(true);
    try {
      await fetch("/api/revalidate?tag=posts");
      toast.success("已清除文章缓存");
    } catch {
      toast.error("文章缓存清理失败");
    } finally {
      setLoadingPosts(false);
    }
  };

  return (
    <VStack gap={4} hAlign="start">
      <Text type="supporting" color="secondary">
        手动使 ISR 缓存失效，让最新文章与首页调整立即生效。
      </Text>
      <HStack gap={3} wrap="wrap">
        <Button
          label="重新渲染首页"
          variant="primary"
          isLoading={loadingHome}
          onClick={revalidateHome}
        />
        <Button
          label="清除文章缓存"
          variant="secondary"
          isLoading={loadingPosts}
          onClick={revalidatePosts}
        />
      </HStack>
    </VStack>
  );
}
