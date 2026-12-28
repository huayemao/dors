"use client";

import React, { useMemo, useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid, GridSpan } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Overlay } from "@astryxdesign/core/Overlay";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Token } from "@astryxdesign/core/Token";
import { Divider } from "@astryxdesign/core/Divider";
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@astryxdesign/core/ToggleButton";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { CoverImage } from "@/components/CoverImage";
import { GuideButton } from "@/app/(home)/PopoverButton";
import { DorsBrandMark } from "@/components/Nav/Logo";

export interface GardenFeedCategory {
  id: number;
  name: string;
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

export interface GardenStats {
  siteName: string;
  siteDescription: string;
  siteIntro: string;
  totalPosts: number;
  totalCategories: number;
  totalBooks: number;
}

interface HomeGardenFeedProps {
  stats: GardenStats;
  heroPosts: GardenFeedPost[];
  streamPosts: GardenFeedPost[];
  categories: GardenFeedCategory[];
}

function getFallbackCoverForId(id: number): string {
  return `/img/covers/cover-${(Math.abs(id) % 6) + 1}.svg`;
}

/**
 * Lead Cover Tile (2x2 on desktop): 16:9 clean cover with a delicate,
 * frosted translucent caption plate inset at the bottom.
 */
function LeadCoverTile({ post }: { post: GardenFeedPost }) {
  return (
    <ClickableCard label={post.title} href={`/posts/${post.id}`} padding={0}>
      <Overlay
        scrim={false}
        position="bottom"
        align="end"
        className="h-full"
        content={
          <VStack padding={3} width="100%">
            <Card
              padding={3}
              elevation="low"
              className="bg-[color-mix(in_srgb,var(--color-background-card)_88%,transparent)] backdrop-blur-md"
            >
              <VStack gap={1} hAlign="start">
                <HStack gap={2} vAlign="center" wrap="wrap">
                  {post.categoryName && (
                    <Text type="supporting" weight="semibold" color="primary">
                      {post.categoryName}
                    </Text>
                  )}
                  {post.dateLabel && (
                    <Text
                      type="supporting"
                      color="secondary"
                      hasTabularNumbers
                    >
                      {post.dateLabel}
                    </Text>
                  )}
                </HStack>

                <Heading level={3} maxLines={2} textWrap="balance">
                  {post.title}
                </Heading>

                {post.excerpt && (
                  <Text
                    type="supporting"
                    color="secondary"
                    maxLines={1}
                    as="p"
                  >
                    {post.excerpt}
                  </Text>
                )}
              </VStack>
            </Card>
          </VStack>
        }
      >
        <AspectRatio ratio={16 / 9} fit="cover" className="h-full">
          <CoverImage
            src={post.coverSrc}
            blurDataURL={post.blurDataURL}
            fallbackSrc={getFallbackCoverForId(post.id)}
            alt={post.title}
            width={960}
            height={540}
            priority
          />
        </AspectRatio>
      </Overlay>
    </ClickableCard>
  );
}

/**
 * Companion Tile (Right Column 1x1): Panoramic 21:9 cover strip + tight editorial body
 * so both right-hand cards naturally match half the height of the 16:9 lead cover with zero dead void.
 */
function CompanionCardTile({
  post,
  isMuted = false,
}: {
  post: GardenFeedPost;
  isMuted?: boolean;
}) {
  return (
    <ClickableCard
      label={post.title}
      href={`/posts/${post.id}`}
      padding={0}
      variant={isMuted ? "muted" : "default"}
    >
      <VStack gap={0}>
        <AspectRatio ratio={21 / 9} fit="cover">
          <CoverImage
            src={post.coverSrc}
            blurDataURL={post.blurDataURL}
            fallbackSrc={getFallbackCoverForId(post.id)}
            alt={post.title}
            width={480}
            height={206}
          />
        </AspectRatio>

        <VStack gap={1.5} padding={3} hAlign="start">
          <HStack justify="between" vAlign="center" width="100%" gap={2}>
            <Text type="supporting" weight="medium" color="secondary">
              {post.categoryName || "文章"}
            </Text>
            {post.dateLabel && (
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {post.dateLabel.replace(/^(创建于 |更新于 )/, "")}
              </Text>
            )}
          </HStack>

          <Heading level={4} maxLines={1} textWrap="pretty">
            {post.title}
          </Heading>

          {post.excerpt ? (
            <Text type="supporting" color="secondary" maxLines={1} as="p">
              {post.excerpt}
            </Text>
          ) : post.tags.length > 0 ? (
            <HStack gap={1} wrap="wrap">
              {post.tags.slice(0, 2).map((tag) => (
                <Token
                  key={tag.id}
                  size="sm"
                  label={tag.name}
                  href={`/tags/${tag.id}`}
                />
              ))}
            </HStack>
          ) : null}
        </VStack>
      </VStack>
    </ClickableCard>
  );
}

/**
 * Standard Medium Article Tile (~368px wide in 3-col grid): Clean 16:10 cover + concise typography.
 */
function StandardArticleTile({ post }: { post: GardenFeedPost }) {
  return (
    <ClickableCard label={post.title} href={`/posts/${post.id}`} padding={0}>
      <VStack gap={0}>
        <AspectRatio ratio={16 / 10} fit="cover">
          <CoverImage
            src={post.coverSrc}
            blurDataURL={post.blurDataURL}
            fallbackSrc={getFallbackCoverForId(post.id)}
            alt={post.title}
            width={560}
            height={350}
          />
        </AspectRatio>

        <VStack gap={2} padding={4} hAlign="start">
          <HStack justify="between" vAlign="center" width="100%" gap={2}>
            <Text type="supporting" weight="medium" color="secondary">
              {post.categoryName || "文章"}
            </Text>
            {post.dateLabel && (
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {post.dateLabel.replace(/^(创建于 |更新于 )/, "")}
              </Text>
            )}
          </HStack>

          <Heading level={4} maxLines={2} textWrap="pretty">
            {post.title}
          </Heading>

          {post.excerpt && (
            <Text type="supporting" color="secondary" maxLines={2} as="p">
              {post.excerpt}
            </Text>
          )}

          {post.tags.length > 0 && (
            <HStack gap={1.5} wrap="wrap" paddingBlockStart={1}>
              {post.tags.slice(0, 2).map((tag) => (
                <Token
                  key={tag.id}
                  size="sm"
                  label={tag.name}
                  href={`/tags/${tag.id}`}
                />
              ))}
            </HStack>
          )}
        </VStack>
      </VStack>
    </ClickableCard>
  );
}

export function HomeGardenFeed({
  stats,
  heroPosts,
  streamPosts,
  categories,
}: HomeGardenFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);

  const allPosts = useMemo(
    () => [...heroPosts, ...streamPosts],
    [heroPosts, streamPosts]
  );

  const filterableCategories = useMemo(() => {
    const postCatIds = new Set(
      allPosts
        .map((p) => p.categoryId)
        .filter((id): id is number => id !== null)
    );
    const matching = categories.filter((c) => postCatIds.has(c.id));
    const source = matching.length > 0 ? matching : categories;
    return source.slice(0, 6);
  }, [allPosts, categories]);

  const displayedStream = useMemo(() => {
    if (selectedCategory === "all") {
      return streamPosts.slice(0, 6);
    }
    const targetId = Number(selectedCategory);
    return allPosts.filter((p) => p.categoryId === targetId).slice(0, 6);
  }, [allPosts, streamPosts, selectedCategory]);

  const activeCategoryObj = useMemo(
    () =>
      selectedCategory === "all"
        ? null
        : categories.find((c) => String(c.id) === selectedCategory) || null,
    [categories, selectedCategory]
  );

  const leadPost = heroPosts[0] ?? null;
  const companionOne = heroPosts[1] ?? null;
  const companionTwo = heroPosts[2] ?? null;

  return (
    <VStack gap={8} width="100%">
      {/* Quiet Editorial Masthead Strip with Hand-Drawn Profile Illustration */}
      <VStack gap={4} width="100%">
        <HStack justify="between" vAlign="center" wrap="wrap" gap={6}>
          <HStack gap={4} vAlign="center">
            <DorsBrandMark size={92} />
            <VStack gap={1.5} hAlign="start" maxWidth={560}>
              <Heading level={1} type="display-2" textWrap="balance">
                {stats.siteName}
              </Heading>
              <Text color="secondary" as="p" textWrap="pretty">
                {stats.siteDescription}，{stats.siteIntro}。
              </Text>
            </VStack>
          </HStack>

          <HStack gap={2} wrap="wrap" vAlign="center">
            <GuideButton />
            <Button
              label="关于花园"
              variant="secondary"
              size="md"
              href="/posts/127"
            />
          </HStack>
        </HStack>

        <Divider />
      </VStack>

      {/* Restrained Asymmetric Feature Spread: 1 Lead Cover (2x2) + 2 Balanced Companions */}
      {leadPost && (
        <Grid columns={isDesktop ? 3 : 1} gap={4} align="stretch">
          <GridSpan
            columns={isDesktop && (companionOne || companionTwo) ? 2 : 1}
            rows={isDesktop && companionOne && companionTwo ? 2 : 1}
          >
            <LeadCoverTile post={leadPost} />
          </GridSpan>

          {companionOne && <CompanionCardTile post={companionOne} />}
          {companionTwo && <CompanionCardTile post={companionTwo} isMuted />}
        </Grid>
      )}

      {/* 花坛近作: Calm 3-Column Medium Article Grid + In-Place Category Filter */}
      <VStack gap={4} width="100%">
        <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <Heading level={3}>花坛近作</Heading>
            {filterableCategories.length > 0 && (
              <ToggleButtonGroup
                type="single"
                size="sm"
                label="按分类筛选花坛文章"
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

        {displayedStream.length === 0 ? (
          <EmptyState
            isCompact
            title="该分类下暂无近期文章"
            description="可前往该分类归档查看历史文章，或切换回全部。"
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
            columns={{ minWidth: 300, max: 3, repeat: "fill" }}
            gap={4}
            align="stretch"
          >
            {displayedStream.map((post) => (
              <StandardArticleTile key={post.id} post={post} />
            ))}
          </Grid>
        )}
      </VStack>
    </VStack>
  );
}
