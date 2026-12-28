import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Overlay } from "@astryxdesign/core/Overlay";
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
import {
  GardenFeedPost,
  HomeGardenFeed,
} from "@/app/(home)/HomeGardenFeed";

type SearchParams = Promise<PaginateOptions>;

export const revalidate = 1200;

function stripPlainExcerpt(raw?: string | null): string {
  if (!raw) return "";
  return raw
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
    getPosts({ perPage: 16, protected: false, type: "normal" }),
    getAllCategories(),
    getActivityCards(),
    getPosts({ type: "book", perPage: 6 }),
  ]);

  const posts = await getProcessedPosts(rawPosts, { imageSize: "large" });
  const visibleCategories = categories.filter((cat) => !cat.hidden);
  const totalPublishedCount = visibleCategories.reduce(
    (sum, cat) => sum + (cat.postCount || 0),
    0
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
      excerpt: stripPlainExcerpt(post.excerpt),
      coverSrc: post.cover_image || post.url,
      blurDataURL: post.blurDataURL,
      dateLabel: formatDateLabel(post),
      categoryId: firstCat?.id ?? null,
      categoryName: firstCat?.name ?? null,
      tags: postTags,
    };
  });

  const heroPosts = normalizedPosts.slice(0, 3);
  const streamPosts =
    normalizedPosts.length > 3 ? normalizedPosts.slice(3) : normalizedPosts;

  return (
    <VStack gap={0}>
      {/* Mosaic 1 & 2: Opening 4x3 Interlocking Collage + Staggered的花坛 Bento Stream (Light & Airy) */}
      <Section variant="transparent" paddingBlock={6} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1160}>
            <HomeGardenFeed
              stats={{
                siteName: SITE_META.name,
                siteDescription: SITE_META.description,
                siteIntro: SITE_META.introduction,
                totalPosts: totalPublishedCount,
                totalCategories: visibleCategories.length,
                totalBooks: books.length,
              }}
              heroPosts={heroPosts}
              streamPosts={streamPosts}
              categories={visibleCategories.map((c) => ({
                id: c.id,
                name: c.name || "未分类",
                postCount: c.postCount || 0,
              }))}
            />
          </VStack>
        </Center>
      </Section>

      {/* Mosaic 3: 常青圃 - Compact Tool & Project Widget Tiles */}
      {activityCards.length > 0 && (
        <Section
          variant="transparent"
          dividers={["top"]}
          paddingBlock={6}
          paddingInline={6}
        >
          <Center axis="horizontal">
            <VStack width="100%" maxWidth={1160} gap={4}>
              <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
                <HStack gap={3} vAlign="center" wrap="wrap">
                  <Heading level={3}>常青圃</Heading>
                  <Text type="supporting" color="secondary">
                    持续打磨的实用小工具与长期作品
                  </Text>
                </HStack>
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
                gap={3}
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

      {/* Mosaic 4: 知识库 - Clean Unobstructed Book Binder Tiles (Zero Cover Overlay) */}
      <Section
        variant="transparent"
        dividers={["top"]}
        paddingBlock={6}
        paddingInline={6}
      >
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1160} gap={4}>
            <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
              <HStack gap={3} vAlign="center" wrap="wrap">
                <Heading level={3}>知识库</Heading>
                <Text type="supporting" color="secondary">
                  按主题装订成册的系统化笔记与读书脉络
                </Text>
              </HStack>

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
                gap={3}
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
                    <Card key={book.id} padding={0}>
                      <VStack gap={0} height="100%" justify="between">
                        <VStack gap={0} width="100%">
                          {/* Full-width 16:9 Book Cover with Refined Frosted Title Plate */}
                          <Overlay
                            scrim={false}
                            position="bottom"
                            align="end"
                            content={
                              <VStack padding={2} width="100%">
                                <Card
                                  padding={3}
                                  elevation="low"
                                  className="bg-[color-mix(in_srgb,var(--color-background-card)_88%,transparent)] backdrop-blur-md"
                                >
                                  <VStack gap={0.5} hAlign="start">
                                    <Link
                                      href={`/posts/${book.id}`}
                                      color="primary"
                                    >
                                      <Heading level={4} maxLines={1}>
                                        {book.title || "未命名知识库"}
                                      </Heading>
                                    </Link>
                                    <Text type="supporting" color="secondary">
                                      {chapters.length > 0
                                        ? `共 ${chapters.length} 篇章节`
                                        : "专题手册"}
                                    </Text>
                                  </VStack>
                                </Card>
                              </VStack>
                            }
                          >
                            <AspectRatio ratio={16 / 9} fit="cover">
                              <CoverImage
                                src={book.cover_image}
                                fallbackSrc={`/img/covers/cover-${(Math.abs(book.id) % 6) + 1}.svg`}
                                alt={book.title || "知识库封面"}
                                width={560}
                                height={315}
                              />
                            </AspectRatio>
                          </Overlay>

                          <VStack gap={2} padding={4} width="100%">
                            {chapters.length > 0 ? (
                              <List density="compact" edge="flush">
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
                          <Link
                            href={`/posts/${book.id}`}
                            type="supporting"
                          >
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
