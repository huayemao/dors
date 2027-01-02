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

import {
  ArticleLibraryCard,
  GardenFeedPost,
} from "@/app/(home)/HomeGardenFeed";
import { PaginateOptions } from "@/lib/paginator";
import { isBuildPhase } from "@/lib/prisma";
import { getPosts, getProcessedPosts } from "@/lib/server/posts";
import { getTagById, getTagIds } from "@/lib/server/tags";
import { getDateString } from "@/lib/utils";

type SearchParams = Promise<PaginateOptions>;

export const revalidate = 3600;

function stripPlainExcerpt(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[.*?\]\(.*?\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*`~\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDateLabel(post: {
  created_at?: Date | null;
  updated_at?: Date | null;
}): string {
  if (!post.updated_at) return "";
  const isFirstCreated =
    post.updated_at?.toString() === post.created_at?.toString();
  return `${isFirstCreated ? "创建于 " : "更新于 "}${getDateString(
    post.updated_at
  )}`;
}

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

  const normalizedPosts: GardenFeedPost[] = posts.map((post: any) => {
    const firstCat = post.posts_category_links?.[0]?.categories || null;
    const postTags = (post.tags || [])
      .filter((t: any): t is { id: number; name: string } =>
        Boolean(t && t.id && t.name)
      )
      .map((t: any) => ({ id: t.id, name: t.name }));

    return {
      id: post.id,
      title: post.title || "未命名文章",
      excerpt: stripPlainExcerpt(post.excerpt) || stripPlainExcerpt(post.content),
      coverSrc: post.cover_image || post.url,
      blurDataURL: post.blurDataURL,
      dateLabel: formatDateLabel(post),
      categoryId: firstCat?.id ?? null,
      categoryName: firstCat?.name ?? null,
      tags: postTags,
    };
  });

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
