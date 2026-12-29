import NextLink from "next/link";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Carousel } from "@astryxdesign/core/Carousel";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { Token } from "@astryxdesign/core/Token";
import { List, ListItem } from "@astryxdesign/core/List";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";

import { SITE_META } from "@/constants";
import { PaginateOptions } from "@/lib/paginator";
import { getPosts, getProcessedPosts } from "@/lib/server/posts";
import { getActivityCards } from "@/lib/server/activityCards";
import { getAllCategories } from "@/lib/server/categories";
import { getDateString } from "@/lib/utils";
import { CoverImage } from "@/components/CoverImage";
import ActivityCard from "@/components/ActivityCard";
import { GuideButton } from "@/app/(home)/PopoverButton";
import {
  CategoryShowcaseCard,
  GardenFeedCategory,
  GardenFeedPost,
  HomeGardenFeed,
} from "@/app/(home)/HomeGardenFeed";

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

export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  void searchParams;

  const [rawPosts, categories, activityCards, books] = await Promise.all([
    getPosts({ perPage: 20, protected: false, type: "normal" }),
    getAllCategories(),
    getActivityCards(),
    getPosts({ type: "book", perPage: 6 }),
  ]);

  const posts = await getProcessedPosts(rawPosts, { imageSize: "large" });
  const visibleCategories = categories.filter((cat) => !cat.hidden);

  // Build fallback cover map from the latest post in each category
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

  return (
    <VStack gap={0}>
      {/* Band 1: Clean Centered Editorial Hero + 4-Column Category Showcase Cards */}
      <Section
        variant="transparent"
        dividers={["bottom"]}
        paddingBlock={10}
        paddingInline={6}
      >
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1280} gap={10}>
            {/* Clean Centered Hero */}
            <Center axis="horizontal">
              <VStack gap={4} hAlign="center" maxWidth={640}>
                <Heading
                  level={1}
                  type="display-3"
                  justify="center"
                  textWrap="balance"
                >
                  {SITE_META.name}
                </Heading>
                <Text
                  type="large"
                  color="secondary"
                  justify="center"
                  textWrap="pretty"
                  as="p"
                >
                  {SITE_META.description}，{SITE_META.introduction}。
                </Text>
                <HStack gap={3} wrap="wrap" justify="center" vAlign="center">
                  <GuideButton />
                  <Button
                    label="关于花园"
                    variant="secondary"
                    size="md"
                    href="/posts/127"
                  />
                </HStack>
              </VStack>
            </Center>

            {/* 4-Column Library-style Category Cards (zero overlays, crisp image + copy) */}
            {normalizedCategories.length > 0 && (
              <VStack gap={4} width="100%">
                <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
                  <Heading level={2}>探索分类</Heading>
                  <Button
                    label="全部文章"
                    variant="ghost"
                    size="sm"
                    href="/posts"
                    endContent={<Icon icon="chevronRight" size="xsm" />}
                  />
                </HStack>

                <Carousel
                  gap={4}
                  hasButtons
                  hasEdgeFade
                  hasSnap
                  label="探索分类"
                >
                  {normalizedCategories.map((category) => (
                    <CategoryShowcaseCard
                      key={category.id}
                      category={category}
                    />
                  ))}
                </Carousel>
              </VStack>
            )}
          </VStack>
        </Center>
      </Section>

      {/* Band 2: 最近更新 - 4-Column Library Article Grid + Category Filter */}
      <Section
        variant="transparent"
        dividers={["bottom"]}
        paddingBlock={10}
        paddingInline={6}
      >
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1280}>
            <HomeGardenFeed
              posts={normalizedPosts}
              categories={normalizedCategories}
            />
          </VStack>
        </Center>
      </Section>

      {/* Band 3: 常青圃 - Clean 3-Column Project Cards */}
      {activityCards.length > 0 && (
        <Section
          variant="muted"
          dividers={["bottom"]}
          paddingBlock={10}
          paddingInline={6}
        >
          <Center axis="horizontal">
            <VStack width="100%" maxWidth={1280} gap={5}>
              <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
                <VStack gap={0.5} hAlign="start">
                  <Heading level={2}>常青圃</Heading>
                  <Text type="supporting" color="secondary">
                    持续打磨的实用小工具与长期作品
                  </Text>
                </VStack>
                <Button
                  label="工作台"
                  variant="ghost"
                  size="sm"
                  href="/apps"
                  endContent={<Icon icon="chevronRight" size="xsm" />}
                />
              </HStack>

              <Grid
                columns={{
                  minWidth: 280,
                  max: Math.min(Math.max(activityCards.length, 2), 3),
                  repeat: "fill",
                }}
                gap={4}
                align="stretch"
              >
                {activityCards.map((card) => (
                  <ActivityCard
                    key={card.id}
                    title={card.title}
                    imgUrl={card.imgUrl || ""}
                    description={card.description}
                    href={card.href}
                    actionName={card.actionName}
                  />
                ))}
              </Grid>
            </VStack>
          </Center>
        </Section>
      )}

      {/* Band 4: 知识库 - Clean 3-Column Book Cards (No image overlay) */}
      <Section variant="transparent" paddingBlock={10} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1280} gap={5}>
            <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
              <VStack gap={0.5} hAlign="start">
                <Heading level={2}>知识库</Heading>
                <Text type="supporting" color="secondary">
                  按主题装订成册的系统化笔记与读书脉络
                </Text>
              </VStack>

              <Button
                label="全部书册"
                variant="ghost"
                size="sm"
                href="/books"
                endContent={<Icon icon="chevronRight" size="xsm" />}
              />
            </HStack>

            {books.length > 0 ? (
              <Grid
                columns={{ minWidth: 300, max: 3, repeat: "fill" }}
                gap={4}
                align="stretch"
              >
                {books.slice(0, 6).map((book: any) => {
                  const chapters: Array<{
                    id: number;
                    title: string | null;
                    updated_at: Date | null;
                  }> = Array.isArray(book.posts) ? book.posts : [];
                  const bookTags: Array<{ id: number; name: string | null }> = (
                    book.tags || []
                  ).filter(Boolean);

                  return (
                    <Card
                      key={book.id}
                      padding={0}
                      className="group overflow-hidden transition-shadow duration-200 hover:shadow-md"
                    >
                      <VStack gap={0} height="100%" justify="between">
                        <VStack gap={0} width="100%">
                          <NextLink
                            href={`/posts/${book.id}`}
                            className="block no-underline"
                          >
                            <VStack gap={0}>
                              <AspectRatio ratio={16 / 9} fit="cover">
                                <CoverImage
                                  src={book.cover_image}
                                  fallbackSrc={`/img/covers/cover-${(Math.abs(book.id) % 6) + 1}.svg`}
                                  alt={book.title || "知识库封面"}
                                  width={480}
                                  height={270}
                                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              </AspectRatio>

                              <VStack gap={1} paddingInline={4} paddingBlockStart={4} hAlign="start">
                                <HStack
                                  justify="between"
                                  vAlign="center"
                                  width="100%"
                                  gap={2}
                                >
                                  <Heading level={4} maxLines={1}>
                                    {book.title || "未命名知识库"}
                                  </Heading>
                                  <Text
                                    type="supporting"
                                    color="secondary"
                                    hasTabularNumbers
                                  >
                                    {chapters.length > 0
                                      ? `${chapters.length} 篇`
                                      : "手册"}
                                  </Text>
                                </HStack>
                              </VStack>
                            </VStack>
                          </NextLink>

                          <VStack gap={2} paddingBlock={3} paddingInline={2} width="100%">
                            {chapters.length > 0 ? (
                              <List density="compact" edge="padded">
                                {chapters.slice(0, 3).map((chapter) => (
                                  <ListItem
                                    key={chapter.id}
                                    href={`/posts/${chapter.id}`}
                                    label={chapter.title || "章节"}
                                    endContent={
                                      chapter.updated_at ? (
                                        <Text
                                          type="supporting"
                                          color="secondary"
                                          hasTabularNumbers
                                        >
                                          {getDateString(chapter.updated_at)}
                                        </Text>
                                      ) : undefined
                                    }
                                  />
                                ))}
                              </List>
                            ) : (
                              <Text
                                type="supporting"
                                color="secondary"
                                maxLines={3}
                                as="p"
                              >
                                {stripPlainExcerpt(book.excerpt) ||
                                  "点击进入浏览完整目录与正文。"}
                              </Text>
                            )}
                          </VStack>
                        </VStack>

                        <HStack
                          justify="between"
                          vAlign="center"
                          width="100%"
                          gap={2}
                          paddingInline={4}
                          paddingBlockEnd={4}
                        >
                          <HStack gap={1} wrap="wrap">
                            {bookTags.slice(0, 2).map((tag) => (
                              <Token
                                key={tag.id}
                                size="sm"
                                label={tag.name || "标签"}
                                href={`/tags/${tag.id}`}
                              />
                            ))}
                          </HStack>
                          <Link href={`/posts/${book.id}`} type="supporting">
                            阅读全册
                          </Link>
                        </HStack>
                      </VStack>
                    </Card>
                  );
                })}
              </Grid>
            ) : (
              <EmptyState
                isCompact
                title="暂无知识库书册"
                description="整理完成的专题知识库将会陈列在这里。"
              />
            )}
          </VStack>
        </Center>
      </Section>
    </VStack>
  );
}
