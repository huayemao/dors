import { Suspense } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Center } from "@astryxdesign/core/Center";
import { getPosts, getPageCount } from "@/lib/server/posts";
import { PaginateOptions } from "@/lib/paginator";
import Pagination from "@/components/Pagination";
import { PostSearch } from "@/components/PostSearch";
import { PostsTable } from "./PostsTable";

type SearchParams = Promise<PaginateOptions & { search?: string }>;

export default async function PostsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const posts = await getPosts({
    ...searchParams,
    includeHiddenCategories: true,
  });
  const pageCount = await getPageCount({
    ...searchParams,
    includeHiddenCategories: true,
  });

  return (
    <VStack gap={5} width="100%" maxWidth={1280}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
        <VStack gap={1} hAlign="start">
          <Heading level={1}>文章管理</Heading>
          <Text type="supporting" color="secondary">
            检索、编辑并维护站点中的所有文章、知识库与页面
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap">
          <Button label="小工具管理" variant="ghost" href="/admin/tools" />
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

      <Card padding={0}>
        <VStack gap={0} width="100%">
          <HStack
            padding={4}
            justify="between"
            vAlign="center"
            wrap="wrap"
            gap={3}
          >
            <Suspense>
              <PostSearch />
            </Suspense>
            <Text type="supporting" color="secondary" hasTabularNumbers>
              当前页 {posts.length} 条 · 共 {pageCount} 页
            </Text>
          </HStack>

          <Divider />

          <PostsTable posts={posts} />

          <Divider />

          <VStack padding={4} width="100%">
            <Center axis="horizontal">
              <Suspense>
                <Pagination pageCount={pageCount} />
              </Suspense>
            </Center>
          </VStack>
        </VStack>
      </Card>
    </VStack>
  );
}
