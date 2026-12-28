import prisma from "@/lib/prisma";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { List, ListItem } from "@astryxdesign/core/List";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { getDateString } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  normal: "文章",
  book: "知识库",
  tool: "小工具",
  page: "页面",
  collection: "合集",
  "diary-collection": "日记",
};

export default async function AdminPage() {
  const [
    postCount,
    bookCount,
    toolCount,
    categoryCount,
    tagCount,
    fileCount,
    recentPosts,
  ] = await Promise.all([
    prisma.posts.count({ where: { type: "normal" } }),
    prisma.posts.count({ where: { type: "book" } }),
    prisma.posts.count({ where: { type: "tool" } }),
    prisma.categories.count(),
    prisma.tags.count(),
    prisma.file.count(),
    prisma.posts.findMany({
      orderBy: { updated_at: "desc" },
      take: 8,
      select: {
        id: true,
        title: true,
        type: true,
        updated_at: true,
      },
    }),
  ]);

  const metrics = [
    { label: "文章", value: postCount, href: "/admin/posts" },
    { label: "知识库", value: bookCount, href: "/admin/posts?search=" },
    { label: "小工具", value: toolCount, href: "/admin/tools" },
    { label: "分类", value: categoryCount, href: "/admin/categories" },
    { label: "标签", value: tagCount, href: "/admin/tags" },
    { label: "文件", value: fileCount, href: "/admin/files" },
  ];

  return (
    <VStack gap={6} width="100%" maxWidth={1200}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
        <VStack gap={1} hAlign="start">
          <Heading level={1}>后台概览</Heading>
          <Text type="supporting" color="secondary">
            管理花野猫的数字花园内容、文件资产与站点配置
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap">
          <Button
            label="创建小工具"
            variant="secondary"
            href="/admin/posts/create?type=tool"
          />
          <Button
            label="创建文章"
            variant="primary"
            href="/admin/posts/create"
          />
        </HStack>
      </HStack>

      <Grid columns={{ minWidth: 160, max: 6, repeat: "fill" }} gap={3}>
        {metrics.map((m) => (
          <ClickableCard
            key={m.label}
            href={m.href}
            label={`进入${m.label}管理`}
            padding={4}
          >
            <VStack gap={1} hAlign="start">
              <HStack justify="between" vAlign="center" width="100%">
                <Text type="supporting" color="secondary">
                  {m.label}
                </Text>
                <Icon icon="chevronRight" size="xsm" color="secondary" />
              </HStack>
              <Heading level={2}>
                <Text type="inherit" hasTabularNumbers>
                  {m.value}
                </Text>
              </Heading>
            </VStack>
          </ClickableCard>
        ))}
      </Grid>

      <Divider />

      <VStack gap={3} width="100%">
        <HStack justify="between" vAlign="center">
          <Heading level={3}>最近更新</Heading>
          <Button
            label="全部文章"
            variant="ghost"
            size="sm"
            href="/admin/posts"
            endContent={<Icon icon="chevronRight" size="xsm" />}
          />
        </HStack>

        <Card padding={0}>
          <List density="balanced" hasDividers edge="padded">
            {recentPosts.map((post) => (
              <ListItem
                key={post.id}
                href={`/admin/posts/${post.id}`}
                label={post.title || `未命名 (#${post.id})`}
                description={TYPE_LABELS[post.type] || post.type}
                endContent={
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {post.updated_at ? getDateString(post.updated_at) : ""}
                  </Text>
                }
              />
            ))}
          </List>
        </Card>
      </VStack>
    </VStack>
  );
}
