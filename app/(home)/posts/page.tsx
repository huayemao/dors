import { Suspense } from "react";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Carousel } from "@astryxdesign/core/Carousel";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";

import Pagination from "@/components/Pagination";
import {
  ArticleLibraryCard,
  CategoryShowcaseCard,
  GardenFeedCategory,
  GardenFeedPost,
} from "@/app/(home)/HomeGardenFeed";
import { SITE_META } from "@/constants";
import { PaginateOptions } from "@/lib/paginator";
import { getAllCategories } from "@/lib/server/categories";
import { getPageCount, getPosts, getProcessedPosts } from "@/lib/server/posts";
import { getDateString } from "@/lib/utils";

type SearchParams = Promise<PaginateOptions>;

export const revalidate = 1200;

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

export default async function PostsPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const searchParams = await props.searchParams;
  const [rawPosts, pageCount, categories] = await Promise.all([
    getPosts({
      ...searchParams,
      protected: false,
      type: "normal",
    }),
    getPageCount(),
    getAllCategories(),
  ]);

  const posts = await getProcessedPosts(rawPosts, { imageSize: "large" });
  const visibleCategories = categories.filter((cat) => !cat.hidden);

  const latestCoverByCategory = new Map<number, any>();
  for (const post of posts as any[]) {
    const catId = post.posts_category_links?.[0]?.categories?.id;
    if (catId && !latestCoverByCategory.has(catId)) {
      const cover = post.cover_image || post.url;
      if (cover) {
        latestCoverByCategory.set(catId, cover);
      }
    }
  }

  const normalizedCategories: GardenFeedCategory[] = visibleCategories.map(
    (cat) => ({
      id: cat.id,
      name: cat.name || "未分类",
      description: cat.meta?.description || "",
      coverSrc:
        cat.meta?.coverImage ||
        latestCoverByCategory.get(cat.id) ||
        `/img/covers/cover-${(Math.abs(cat.id) % 6) + 1}.svg`,
      postCount: cat.postCount || 0,
    })
  );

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

  const key = normalizedPosts.map((e) => e.id).join(",");

  return (
    <Section
      key={key}
      variant="transparent"
      paddingBlock={10}
      paddingInline={6}
    >
      <Center axis="horizontal">
        <VStack width="100%" maxWidth={1280} gap={8}>
          <VStack gap={3} width="100%">
            <HStack justify="between" vAlign="end" wrap="wrap" gap={3}>
              <VStack gap={1.5}>
                <Heading level={1} type="display-3">
                  博客（花坛）
                </Heading>
                <Text type="supporting" color="secondary" as="p">
                  {SITE_META.introduction}
                </Text>
              </VStack>
            </HStack>
            <Divider />
          </VStack>

          {normalizedCategories.length > 0 && (
            <Carousel gap={4} hasButtons hasEdgeFade hasSnap label="探索分类">
              {normalizedCategories.map((category) => (
                <CategoryShowcaseCard key={category.id} category={category} />
              ))}
            </Carousel>
          )}

          {normalizedPosts.length === 0 ? (
            <EmptyState
              isCompact
              title="暂无文章"
              description="当前页没有可显示的文章内容。"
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

          <Center axis="horizontal">
            <Suspense>
              <Pagination pageCount={pageCount} />
            </Suspense>
          </Center>
        </VStack>
      </Center>
    </Section>
  );
}
