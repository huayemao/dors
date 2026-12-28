import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { List, ListItem } from "@astryxdesign/core/List";
import { Badge } from "@astryxdesign/core/Badge";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { getTools } from "@/lib/server/tools";

export default async function AdminToolsPage() {
  const tools = await getTools();

  return (
    <VStack gap={5} width="100%" maxWidth={1200}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
        <VStack gap={1} hAlign="start">
          <Heading level={1}>小工具管理</Heading>
          <Text type="supporting" color="secondary">
            管理在线小工具页面的内容、分类与访问路径
          </Text>
        </VStack>

        <Button
          label="创建小工具"
          variant="primary"
          href="/admin/posts/create?type=tool"
        />
      </HStack>

      <Card padding={0}>
        {tools.length === 0 ? (
          <VStack padding={8}>
            <EmptyState
              isCompact
              title="暂无小工具"
              description="点击右上角「创建小工具」开始添加。"
              actions={
                <Button
                  label="创建小工具"
                  variant="primary"
                  href="/admin/posts/create?type=tool"
                />
              }
            />
          </VStack>
        ) : (
          <List density="balanced" hasDividers edge="padded">
            {tools.map((tool) => {
              const category =
                tool.posts_category_links?.[0]?.categories?.name || "未分类";
              return (
                <ListItem
                  key={tool.id}
                  href={`/admin/posts/${tool.id}`}
                  label={tool.title || `Tool #${tool.id}`}
                  description={tool.excerpt || undefined}
                  endContent={
                    <HStack gap={2} vAlign="center">
                      <Badge variant="neutral" label={category} />
                      <Button
                        label="查看"
                        variant="ghost"
                        size="sm"
                        href={`/tools/${tool.slug || tool.id}`}
                      />
                      <Button
                        label="编辑"
                        variant="secondary"
                        size="sm"
                        href={`/admin/posts/${tool.id}`}
                      />
                    </HStack>
                  }
                />
              );
            })}
          </List>
        )}
      </Card>
    </VStack>
  );
}
