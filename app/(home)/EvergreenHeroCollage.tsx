"use client";

import { useState } from "react";
import NextLink from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";

import { CoverImage } from "@/components/CoverImage";
import type { ActivityCardData } from "@/lib/server/activityCards";

function getFallbackCover(seed: number): string {
  return `/img/covers/cover-${(Math.abs(seed || 1) % 6) + 1}.svg`;
}

function ImageOverlayContent({
  title,
  description,
  meta,
  actionName,
  size = "md",
}: {
  title: string;
  description?: string;
  meta?: string;
  actionName?: string;
  size?: "lg" | "md" | "sm";
}) {
  return (
    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-12 pb-3.5 text-white transition-opacity duration-200">
      <div className="flex flex-col gap-1 min-w-0">
        {meta ? (
          <span className="text-xs font-medium text-white/75 tracking-wide">
            {meta}
          </span>
        ) : null}

        <div className="flex items-end justify-between gap-3 min-w-0">
          <div className="min-w-0 flex-1 flex flex-col gap-0.5">
            <h3
              className={`font-semibold text-white leading-snug drop-shadow-sm ${size === "lg"
                  ? "text-xl md:text-2xl line-clamp-1"
                  : size === "md"
                    ? "text-lg line-clamp-1"
                    : "text-base line-clamp-1"
                }`}
            >
              {title}
            </h3>
            {description ? (
              <p
                className={`text-white/80 leading-snug ${size === "lg"
                    ? "text-sm line-clamp-2"
                    : "text-xs line-clamp-1"
                  }`}
              >
                {description}
              </p>
            ) : null}
          </div>

          {actionName ? (
            <span className="shrink-0 inline-flex items-center gap-0.5 text-xs font-medium text-white/90 group-hover:text-white transition-colors pb-0.5">
              {actionName}
              <ChevronRight className="size-3.5" />
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ContainerCarousel({
  card,
  featured = false,
}: {
  card: ActivityCardData;
  featured?: boolean;
}) {
  const posts = card.posts || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const current = posts[activeIndex] || posts[0];

  if (!current) return null;

  const canNavigate = posts.length > 1;
  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + posts.length) % posts.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % posts.length);

  return (
    <Card padding={0} className="group relative h-full min-h-0 overflow-hidden">
      <div
        className={`relative w-full h-full min-h-0 ${featured ? "aspect-[16/10] lg:aspect-auto" : "aspect-[16/9] lg:aspect-auto"
          }`}
      >
        <NextLink
          href={current.href}
          className="block absolute inset-0 w-full h-full no-underline"
        >
          <CoverImage
            src={current.cover_image}
            fallbackSrc={getFallbackCover(current.id)}
            alt={current.title}
            width={featured ? 960 : 640}
            height={featured ? 540 : 360}
            priority={featured}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <ImageOverlayContent
            title={current.title}
            description={current.excerpt}
            meta={
              current.dateLabel
                ? `${card.title} · ${current.dateLabel}`
                : card.title
            }
            size={featured ? "lg" : "md"}
          />
        </NextLink>

        {/* Top-right floating carousel controls */}
        {canNavigate && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 backdrop-blur-sm text-white">
            <button
              type="button"
              aria-label="上一篇"
              onClick={goPrev}
              className="p-0.5 rounded-full hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <span className="text-[11px] font-medium tabular-nums px-0.5">
              {activeIndex + 1}/{posts.length}
            </span>
            <button
              type="button"
              aria-label="下一篇"
              onClick={goNext}
              className="p-0.5 rounded-full hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        )}

        {/* Top-left subtle container dots */}
        {canNavigate && (
          <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-1.5">
            {posts.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                aria-label={`切换到第 ${idx + 1} 篇`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all shadow-sm ${idx === activeIndex
                    ? "w-5 bg-white"
                    : "w-1.5 bg-white/55 hover:bg-white/85"
                  }`}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function ContainerPostList({
  card,
  featured = false,
}: {
  card: ActivityCardData;
  featured?: boolean;
}) {
  const posts = card.posts || [];

  return (
    <Card padding={0} className="h-full min-h-0 overflow-hidden">
      <VStack gap={0} height="100%" justify="between" width="100%" className="min-h-0">
        <VStack gap={0} width="100%" className="min-h-0 flex-1 overflow-hidden">
          <HStack
            justify="between"
            vAlign="center"
            gap={2}
            paddingInline={4}
            paddingBlock={3}
            width="100%"
          >
            <VStack gap={0.5} className="min-w-0 flex-1">
              <Heading
                level={featured ? 3 : 4}
                maxLines={1}
                className="w-full min-w-0 truncate"
              >
                {card.title}
              </Heading>
              {card.description ? (
                <Text
                  type="supporting"
                  color="secondary"
                  maxLines={1}
                  display="block"
                  className="w-full min-w-0 truncate"
                >
                  {card.description}
                </Text>
              ) : null}
            </VStack>
            {card.href && card.href !== "#" ? (
              <Link href={card.href} type="supporting" className="shrink-0">
                {card.actionName || "全部"}
              </Link>
            ) : null}
          </HStack>

          <Divider />

          <VStack paddingBlock={2} paddingInline={2} width="100%" isScrollable className="min-h-0 flex-1">
            <List density="compact" hasDividers edge="padded">
              {posts.map((post) => (
                <ListItem
                  key={post.id}
                  href={post.href}
                  label={post.title}
                  endContent={
                    post.dateLabel ? (
                      <Text
                        type="supporting"
                        color="secondary"
                        hasTabularNumbers
                      >
                        {post.dateLabel}
                      </Text>
                    ) : (
                      <Icon icon="chevronRight" size="xsm" color="secondary" />
                    )
                  }
                />
              ))}
            </List>
          </VStack>
        </VStack>
      </VStack>
    </Card>
  );
}

function SingleActivityTile({
  card,
  variant,
  index,
}: {
  card: ActivityCardData;
  variant: "featured" | "side" | "compact";
  index: number;
}) {
  const fallback = getFallbackCover(card.postId || index + 1);

  return (
    <NextLink
      href={card.href || "#"}
      className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <Card
        padding={0}
        className="h-full min-h-0 overflow-hidden transition-shadow duration-200 group-hover:shadow-md"
      >
        <div
          className={`relative w-full h-full overflow-hidden bg-[var(--color-background-muted)] ${variant === "featured"
              ? "aspect-[16/10] lg:aspect-auto"
              : variant === "side"
                ? "aspect-[16/9] lg:aspect-auto"
                : "aspect-[16/9]"
            }`}
        >
          <CoverImage
            src={card.imgUrl || undefined}
            fallbackSrc={fallback}
            alt={card.title}
            width={variant === "featured" ? 960 : 640}
            height={variant === "featured" ? 600 : 360}
            priority={variant === "featured"}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <ImageOverlayContent
            title={card.title}
            description={card.description}
            actionName={card.actionName || "开始探索"}
            size={variant === "featured" ? "lg" : variant === "side" ? "md" : "sm"}
          />
        </div>
      </Card>
    </NextLink>
  );
}

function renderContainer(
  card: ActivityCardData,
  variant: "featured" | "side" | "compact",
  index: number
) {
  const hasPosts = Array.isArray(card.posts) && card.posts.length > 0;
  if (!hasPosts) {
    return <SingleActivityTile card={card} variant={variant} index={index} />;
  }
  if (card.displayMode === "list") {
    return <ContainerPostList card={card} featured={variant === "featured"} />;
  }
  return <ContainerCarousel card={card} featured={variant === "featured"} />;
}

export function EvergreenHeroCollage({
  cards,
}: {
  cards: ActivityCardData[];
}) {
  if (cards.length === 0) return null;

  const [primary, ...rest] = cards;
  const sideCards = rest.slice(0, 2);
  const extraCards = rest.slice(2);

  return (
    <VStack gap={4} width="100%">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full lg:h-[clamp(340px,calc(100dvh-280px),480px)]">
        <div
          className={
            sideCards.length > 0
              ? "lg:col-span-7 h-full min-h-0"
              : "lg:col-span-12 h-full min-h-0"
          }
        >
          {renderContainer(primary, "featured", 0)}
        </div>

        {sideCards.length > 0 && (
          <div
            className={`lg:col-span-5 grid grid-cols-1 gap-4 h-full min-h-0 ${sideCards.length === 2 ? "lg:grid-rows-2" : "lg:grid-rows-1"
              }`}
          >
            {sideCards.map((card, idx) => (
              <div key={card.id} className="h-full min-h-0">
                {renderContainer(card, "side", idx + 1)}
              </div>
            ))}
          </div>
        )}
      </div>

      {extraCards.length > 0 && (
        <Grid
          columns={{
            minWidth: 280,
            max: Math.min(extraCards.length, 3),
            repeat: "fill",
          }}
          gap={4}
          align="stretch"
        >
          {extraCards.map((card, idx) => (
            <div key={card.id} className="h-full">
              {renderContainer(card, "compact", idx + 3)}
            </div>
          ))}
        </Grid>
      )}
    </VStack>
  );
}
