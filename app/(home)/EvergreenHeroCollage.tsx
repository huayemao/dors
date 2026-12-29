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
    <Card padding={0} className="h-full overflow-hidden">
      <VStack gap={0} height="100%" justify="between" width="100%">
        {/* Container Header */}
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
          </VStack>

          <HStack gap={1.5} vAlign="center" className="shrink-0">
            {canNavigate && (
              <>
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {activeIndex + 1} / {posts.length}
                </Text>
                <IconButton
                  size="sm"
                  variant="ghost"
                  label="上一篇"
                  icon={<ChevronLeft className="size-4" />}
                  onClick={goPrev}
                />
                <IconButton
                  size="sm"
                  variant="ghost"
                  label="下一篇"
                  icon={<ChevronRight className="size-4" />}
                  onClick={goNext}
                />
              </>
            )}
          </HStack>
        </HStack>

        <Divider />

        {/* Active Post Slide */}
        <NextLink
          href={current.href}
          className="group block w-full flex-1 no-underline"
        >
          {featured ? (
            <VStack gap={0} width="100%" height="100%">
              <AspectRatio ratio={16 / 9} fit="cover">
                <CoverImage
                  src={current.cover_image}
                  fallbackSrc={getFallbackCover(current.id)}
                  alt={current.title}
                  width={960}
                  height={540}
                  priority
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </AspectRatio>
              <VStack gap={1.5} padding={4} width="100%">
                <HStack justify="between" vAlign="center" gap={2} width="100%">
                  <Heading
                    level={4}
                    maxLines={1}
                    className="min-w-0 flex-1 truncate"
                  >
                    {current.title}
                  </Heading>
                  {current.dateLabel ? (
                    <Text
                      type="supporting"
                      color="secondary"
                      hasTabularNumbers
                      className="shrink-0"
                    >
                      {current.dateLabel}
                    </Text>
                  ) : null}
                </HStack>
                {current.excerpt ? (
                  <Text
                    type="supporting"
                    color="secondary"
                    maxLines={2}
                    display="block"
                    as="p"
                  >
                    {current.excerpt}
                  </Text>
                ) : null}
              </VStack>
            </VStack>
          ) : (
            <div className="grid grid-cols-12 h-full items-stretch">
              <div className="col-span-5 min-h-[120px] overflow-hidden bg-[var(--color-background-muted)]">
                <CoverImage
                  src={current.cover_image}
                  fallbackSrc={getFallbackCover(current.id)}
                  alt={current.title}
                  width={420}
                  height={280}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <VStack
                gap={1.5}
                padding={4}
                justify="between"
                className="col-span-7 min-w-0"
              >
                <VStack gap={1} width="100%">
                  <Text
                    type="body"
                    weight="semibold"
                    display="block"
                    maxLines={2}
                    className="w-full min-w-0"
                  >
                    {current.title}
                  </Text>
                  {current.excerpt ? (
                    <Text
                      type="supporting"
                      color="secondary"
                      maxLines={1}
                      display="block"
                      as="p"
                      className="w-full min-w-0 truncate"
                    >
                      {current.excerpt}
                    </Text>
                  ) : null}
                </VStack>
                {current.dateLabel ? (
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {current.dateLabel}
                  </Text>
                ) : null}
              </VStack>
            </div>
          )}
        </NextLink>

        {/* Bottom indicator dots + optional container link */}
        {(canNavigate || (card.href && card.href !== "#")) && (
          <HStack
            justify="between"
            vAlign="center"
            gap={2}
            paddingInline={4}
            paddingBlock={2}
            width="100%"
            className="border-t border-[var(--color-border)]"
          >
            <HStack gap={1.5} vAlign="center">
              {canNavigate &&
                posts.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`切换到第 ${idx + 1} 篇`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-5 bg-[var(--color-text-primary)]"
                        : "w-1.5 bg-[var(--color-border)] hover:bg-[var(--color-text-secondary)]"
                    }`}
                  />
                ))}
            </HStack>
            {card.href && card.href !== "#" ? (
              <Link href={card.href} type="supporting">
                {card.actionName || "进入"}
              </Link>
            ) : null}
          </HStack>
        )}
      </VStack>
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
    <Card padding={0} className="h-full overflow-hidden">
      <VStack gap={0} height="100%" justify="between" width="100%">
        <VStack gap={0} width="100%">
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

          <VStack paddingBlock={2} paddingInline={2} width="100%">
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

  if (variant === "side") {
    return (
      <NextLink
        href={card.href || "#"}
        className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        <Card
          padding={0}
          className="h-full overflow-hidden transition-shadow duration-200 group-hover:shadow-md"
        >
          <div className="grid grid-cols-12 h-full items-stretch">
            <div className="col-span-5 h-full min-h-[140px] overflow-hidden bg-[var(--color-background-muted)]">
              <CoverImage
                src={card.imgUrl || undefined}
                fallbackSrc={fallback}
                alt={card.title}
                width={480}
                height={320}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </div>
            <VStack
              gap={2}
              padding={4}
              justify="between"
              className="col-span-7 min-w-0"
            >
              <VStack gap={1.5} width="100%">
                <Heading level={3} maxLines={2} className="w-full min-w-0">
                  {card.title}
                </Heading>
                {card.description ? (
                  <Text
                    type="supporting"
                    color="secondary"
                    maxLines={2}
                    display="block"
                    as="p"
                  >
                    {card.description}
                  </Text>
                ) : null}
              </VStack>
              <Text
                type="supporting"
                color="secondary"
                className="inline-flex items-center gap-1"
              >
                {card.actionName || "开始探索"}
                <Icon icon="chevronRight" size="xsm" />
              </Text>
            </VStack>
          </div>
        </Card>
      </NextLink>
    );
  }

  return (
    <NextLink
      href={card.href || "#"}
      className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <Card
        padding={0}
        className="h-full overflow-hidden transition-shadow duration-200 group-hover:shadow-md"
      >
        <VStack gap={0} height="100%" justify="between" width="100%">
          <AspectRatio ratio={16 / 9} fit="cover">
            <CoverImage
              src={card.imgUrl || undefined}
              fallbackSrc={fallback}
              alt={card.title}
              width={variant === "featured" ? 960 : 480}
              height={variant === "featured" ? 540 : 270}
              priority={variant === "featured"}
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </AspectRatio>
          <VStack gap={2} padding={variant === "featured" ? 5 : 4} width="100%">
            <HStack justify="between" vAlign="center" gap={3} width="100%">
              <Heading
                level={variant === "featured" ? 2 : 4}
                maxLines={1}
                className="min-w-0 flex-1 truncate"
              >
                {card.title}
              </Heading>
              {variant === "featured" && (
                <Text
                  type="supporting"
                  color="secondary"
                  className="shrink-0 inline-flex items-center gap-1"
                >
                  {card.actionName || "开始探索"}
                  <Icon icon="chevronRight" size="xsm" />
                </Text>
              )}
            </HStack>
            {card.description ? (
              <Text
                type={variant === "featured" ? "body" : "supporting"}
                color="secondary"
                maxLines={variant === "featured" ? 2 : 1}
                display="block"
                as="p"
                className={variant === "compact" ? "w-full min-w-0 truncate" : undefined}
              >
                {card.description}
              </Text>
            ) : null}
          </VStack>
        </VStack>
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full">
        <div
          className={
            sideCards.length > 0 ? "lg:col-span-7 h-full" : "lg:col-span-12 h-full"
          }
        >
          {renderContainer(primary, "featured", 0)}
        </div>

        {sideCards.length > 0 && (
          <div className="lg:col-span-5 grid grid-cols-1 gap-4 h-full">
            {sideCards.map((card, idx) => (
              <div key={card.id} className="h-full">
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
