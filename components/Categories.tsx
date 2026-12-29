"use client";

import { useContext } from "react";
import { useSelectedLayoutSegments } from "next/navigation";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { List, ListItem } from "@astryxdesign/core/List";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { CategoriesContext } from "@/contexts/categories";

export function Categories() {
  const segments = useSelectedLayoutSegments() || [];
  const categories = useContext(CategoriesContext);
  const [, id] = segments;

  const visibleCategories = categories.filter((e) => !e.hidden);

  return (
    <Card padding={5} className="w-full">
      <VStack gap={4} width="100%">
        <Heading level={2}>全部分类</Heading>
        <Divider />
        <List density="balanced" hasDividers edge="padded">
          {visibleCategories.map((cat) => {
            const isActive =
              Number(id) === cat.id && segments.includes("categories");
            const desc = (cat.meta as { description?: string } | null)
              ?.description;

            return (
              <ListItem
                key={cat.id}
                href={`/categories/${cat.id}`}
                label={cat.name || "未分类"}
                description={desc || undefined}
                isSelected={isActive}
                endContent={
                  <Text
                    type="supporting"
                    color="secondary"
                    hasTabularNumbers
                  >
                    {cat.postCount ?? 0} 篇
                  </Text>
                }
              />
            );
          })}
        </List>
        {visibleCategories.length === 0 && (
          <Text type="supporting" color="secondary">
            暂无分类
          </Text>
        )}
      </VStack>
    </Card>
  );
}
