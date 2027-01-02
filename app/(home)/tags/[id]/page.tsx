import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { EmptyState } from "@astryxdesign/core/EmptyState";

import { ArticleLibraryCard } from "@/app/(home)/HomeGardenFeed";
import { PaginateOptions } from "@/lib/paginator";
import { isBuildPhase } from "@/lib/prisma";
import {
  getPosts,
  getProcessedPosts,
  toGardenFeedPosts,
} from "@/lib/server/posts";
import { getTagById, getTagIds } from "@/lib/server/tags";

type SearchParams = Promise<PaginateOptions>;

export const revalidate = 3600;

export default async function PostsByTag(props: {
  searchParams: Promise<SearchParams>;
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const tagId = Number(params.id);

  const [rawPosts, tag] = await Promise.all([
    getPosts({ perPage: 200, ...searchParams, tagId, protected: false }),
    getTagById(tagId),
  ]);

  if (!tag) {
    throw new Error("Tag not found");
  }

  const posts = await getProcessedPosts(rawPosts, { imageSize: "large" });
  const normalizedPosts = toGardenFeedPosts(posts);

  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={6}>
      <Center axis="horizontal">
        <VStack width="100%" maxWidth={1280} gap={8}>
          <VStack gap={3} width="100%">
            <Breadcrumbs variant="supporting">
              <BreadcrumbItem href="/">首页</BreadcrumbItem>
              <BreadcrumbItem href="/tags">分类和标签</BreadcrumbItem>
              <BreadcrumbItem isCurrent>{tag.name}</BreadcrumbItem>
            </Breadcrumbs>

            <HStack justify="between" vAlign="end" wrap="wrap" gap={3}>
              <VStack gap={1.5}>
                <Heading level={1} type="display-3">
                  {tag.name}
                </Heading>
                <Text type="supporting" color="secondary" as="p">
                  共有 {normalizedPosts.length} 篇带有「{tag.name}」标签的文章
                </Text>
              </VStack>
            </HStack>
            <Divider />
          </VStack>

          {normalizedPosts.length === 0 ? (
            <EmptyState
              isCompact
              title="该标签下暂无文章"
              description="可以前往分类和标签页浏览其他主题。"
            />
          ) : (
            <Grid
              columns={{ minWidth: 240, max: 4, repeat: "fill" }}
              gap={4}
              align="stretch"
            >
              {normalizedPosts.map((post) => (
                <ArticleLibraryCard key={post.id} post={post} />
              ))}
            </Grid>
          )}
        </VStack>
      </Center>
    </Section>
  );
}

export async function generateStaticParams() {
  if (isBuildPhase) {
    return [];
  }
  const tags = (await getTagIds()).slice(0, 5);
  return tags.map((tag) => ({
    id: String(tag.id),
  }));
}
