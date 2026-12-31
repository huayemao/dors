"use client";

import React, { useMemo, useState } from "react";
import NextLink from "next/link";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Token } from "@astryxdesign/core/Token";
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@astryxdesign/core/ToggleButton";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { CoverImage } from "@/components/CoverImage";

export interface GardenFeedCategory {
  id: number;
  name: string;
  description: string;
  coverSrc: any;
  postCount: number;
}

export interface GardenFeedTag {
  id: number;
  name: string;
}

export interface GardenFeedPost {
  id: number;
  title: string;
  excerpt: string;
  coverSrc: any;
  blurDataURL?: string;
  dateLabel: string;
  categoryId: number | null;
  categoryName: string | null;
  tags: GardenFeedTag[];
}

interface HomeGardenFeedProps {
  posts: GardenFeedPost[];
  categories: GardenFeedCategory[];
}

function getFallbackCoverForId(id: number): string {
  return `/img/covers/cover-${(Math.abs(id) % 6) + 1}.svg`;
}

/**
 * Library-style 4-column Category Card:
 * Clean unobstructed 16:9 image on top + crisp single-line title & description with proper ellipsis.
 */
export function CategoryShowcaseCard({
  category,
}: {
  category: GardenFeedCategory;
}) {
  return (
    <NextLink
      href={`/categories/${category.id}`}
      className="group block w-[296px] shrink-0 h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <Card
        padding={0}
        className="h-full overflow-hidden transition-shadow duration-200 group-hover:shadow-md"
      >
        <VStack gap={0} width="100%">
          <AspectRatio ratio={16 / 9} fit="cover">
            <CoverImage
              src={category.coverSrc}
              fallbackSrc={getFallbackCoverForId(category.id)}
              alt={category.name}
              width={480}
              height={270}
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </AspectRatio>

          <VStack gap={1.5} padding={4} width="100%" hAlign="stretch">
            <HStack justify="between" vAlign="center" width="100%" gap={2}>
              <Heading
                level={3}
                maxLines={1}
                className="min-w-0 flex-1 truncate"
              >
                {category.name}
              </Heading>
              <Text
                type="supporting"
                color="secondary"
                hasTabularNumbers
                className="shrink-0"
              >
                {category.postCount} 篇
              </Text>
            </HStack>

            <Text
              type="supporting"
              color="secondary"
              maxLines={1}
              display="block"
              as="p"
              className="w-full min-w-0 truncate"
            >
              {category.description || `「${category.name}」专栏文章与笔记`}
            </Text>
          </VStack>
        </VStack>
      </Card>
    </NextLink>
  );
}

/**
 * Library-style 4-column Article Card:
 * Uniform 1-line title + 1-line excerpt (with guaranteed CSS ellipsis),
 * fixed bottom row combining category/date + up to 2 compact tags (falls back cleanly when untagged).
 */
export function ArticleLibraryCard({ post }: { post: GardenFeedPost }) {
  const shortDate = post.dateLabel.replace(/^(创建于 |更新于 )/, "");

  return (
    <Card
      padding={0}
      className="group h-full min-w-0 overflow-hidden transition-shadow duration-200 hover:shadow-md"
    >
      <VStack gap={0} height="100%" width="100%" justify="between">
        <NextLink
          href={`/posts/${post.id}`}
          className="block w-full min-w-0 no-underline flex-1"
        >
          <VStack gap={0} width="100%">
            <AspectRatio ratio={16 / 9} fit="cover">
              <CoverImage
                src={post.coverSrc}
                blurDataURL={post.blurDataURL}
                fallbackSrc={getFallbackCoverForId(post.id)}
                alt={post.title}
                width={480}
                height={270}
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </AspectRatio>

            <VStack
              gap={1.5}
              paddingInline={4}
              paddingBlockStart={4}
              paddingBlockEnd={2}
              width="100%"
              hAlign="stretch"
            >
              <Text
                type="body"
                weight="semibold"
                display="block"
                maxLines={1}
                className="w-full min-w-0 truncate"
              >
                {post.title}
              </Text>

              <Text
                type="supporting"
                color="secondary"
                maxLines={1}
                display="block"
                as="p"
                className="w-full min-w-0 truncate"
              >
                {post.excerpt || `阅读「${post.title}」完整内容`}
              </Text>
            </VStack>
          </VStack>
        </NextLink>

        {/* Fixed single-line footer: up to 2 tags on the left + date on the right (always populated for even height) */}
        <HStack
          justify="between"
          vAlign="center"
          width="100%"
          gap={2}
          paddingInline={4}
          paddingBlockEnd={3}
          paddingBlockStart={1}
        >
          <HStack
            gap={1}
            vAlign="center"
            wrap="nowrap"
            className="min-w-0 flex-1 overflow-hidden"
          >
            {post.tags.length > 0 ? (
              post.tags.slice(0, 2).map((tag) => (
                <Token
                  key={tag.id}
                  size="sm"
                  label={tag.name}
                  href={`/tags/${tag.id}`}
                />
              ))
            ) : (
              <Text
                type="supporting"
                color="secondary"
                maxLines={1}
                className="truncate"
              >
                {post.categoryName || "未分类"}
              </Text>
            )}
          </HStack>

          {shortDate && (
            <Text
              type="supporting"
              color="secondary"
              hasTabularNumbers
              className="shrink-0"
            >
              {shortDate}
            </Text>
          )}
        </HStack>
      </VStack>
    </Card>
  );
}

export function HomeGardenFeed({ posts, categories }: HomeGardenFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filterableCategories = useMemo(() => {
    const postCatIds = new Set(
      posts
        .map((p) => p.categoryId)
        .filter((id): id is number => id !== null)
    );
    const matching = categories.filter((c) => postCatIds.has(c.id));
    const source = matching.length > 0 ? matching : categories;
    return source.slice(0, 6);
  }, [posts, categories]);

  const displayedPosts = useMemo(() => {
    if (selectedCategory === "all") {
      return posts.slice(0, 8);
    }
    const targetId = Number(selectedCategory);
    return posts.filter((p) => p.categoryId === targetId).slice(0, 8);
  }, [posts, selectedCategory]);

  const activeCategoryObj = useMemo(
    () =>
      selectedCategory === "all"
        ? null
        : categories.find((c) => String(c.id) === selectedCategory) || null,
    [categories, selectedCategory]
  );

  return (
    <VStack gap={5} width="100%">
      <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
        <HStack gap={3} vAlign="center" wrap="wrap">
          <Heading level={2}>最近更新</Heading>
          {filterableCategories.length > 0 && (
            <ToggleButtonGroup
              type="single"
              size="sm"
              label="按分类筛选最近更新"
              value={selectedCategory}
              onChange={(next) => {
                setSelectedCategory(
                  typeof next === "string" && next ? next : "all"
                );
              }}
            >
              <ToggleButton value="all" label="全部" />
              {filterableCategories.map((cat) => (
                <ToggleButton
                  key={cat.id}
                  value={String(cat.id)}
                  label={cat.name}
                />
              ))}
            </ToggleButtonGroup>
          )}
        </HStack>

        <Button
          label={
            activeCategoryObj
              ? `进入「${activeCategoryObj.name}」`
              : "全部文章"
          }
          variant="ghost"
          size="sm"
          href={
            activeCategoryObj
              ? `/categories/${activeCategoryObj.id}`
              : "/posts"
          }
          endContent={<Icon icon="chevronRight" size="xsm" />}
        />
      </HStack>

      {displayedPosts.length === 0 ? (
        <EmptyState
          isCompact
          title="该分类下暂无近期文章"
          description="可前往该分类专栏查看更早归档，或切回全部。"
          actions={
            <Button
              label="查看全部"
              variant="secondary"
              size="sm"
              onClick={() => setSelectedCategory("all")}
            />
          }
        />
      ) : (
        <Grid
          columns={{ minWidth: 240, max: 4, repeat: "fill" }}
          gap={4}
          align="stretch"
        >
          {displayedPosts.map((post) => (
            <ArticleLibraryCard key={post.id} post={post} />
          ))}
        </Grid>
      )}
    </VStack>
  );
}
