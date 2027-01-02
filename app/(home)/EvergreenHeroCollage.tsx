"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { List, ListItem } from "@astryxdesign/core/List";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { Badge } from "@astryxdesign/core/Badge";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";

import { CoverImage } from "@/components/CoverImage";
import type { ActivityCardData } from "@/lib/server/activityCards";
import {
  COL_SPAN_CLASSES,
  ROW_SPAN_CLASSES,
  getToneClasses,
  resolveBlockType,
  resolveGridSpan,
  type EvergreenOverlayStyle,
} from "@/lib/isomorphic/evergreen";

function getFallbackCover(seed: number | string): string {
  let num = typeof seed === "number" ? seed : 1;
  if (typeof seed === "string") {
    num = Array.from(seed).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) || 1;
  }
  return `/img/covers/cover-${(Math.abs(num || 1) % 6) + 1}.svg`;
}

function isExternalHref(href?: string): boolean {
  return Boolean(href && /^https?:\/\//i.test(href));
}

function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <NextLink href={href || "#"} className={className}>
      {children}
    </NextLink>
  );
}

function ImageOverlayContent({
  title,
  description,
  eyebrow,
  actionName,
  size = "md",
  overlayStyle = "dark",
  headingTag = "h2",
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actionName?: string;
  size?: "lg" | "md" | "sm";
  overlayStyle?: EvergreenOverlayStyle;
  headingTag?: "h2" | "h3";
}) {
  const HeadingEl = headingTag;
  const overlayBg =
    overlayStyle === "glass"
      ? "inset-x-3 bottom-3 rounded-xl bg-black/50 backdrop-blur-md border border-white/15 px-4 py-3"
      : overlayStyle === "subtle"
        ? "inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-4 pt-10 pb-3.5"
        : "inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-5 pt-14 pb-4";

  return (
    <div
      className={`absolute ${overlayBg} text-white transition-opacity duration-200`}
    >
      <div className="flex flex-col gap-1 min-w-0">
        {eyebrow ? (
          <span className="text-[11px] font-medium text-white/80 tracking-wider uppercase">
            {eyebrow}
          </span>
        ) : null}

        <div className="flex items-end justify-between gap-3 min-w-0">
          <div className="min-w-0 flex-1 flex flex-col gap-0.5">
            <HeadingEl
              className={`font-semibold text-white leading-snug drop-shadow-sm m-0 ${
                size === "lg"
                  ? "text-xl md:text-2xl line-clamp-2"
                  : size === "md"
                    ? "text-lg line-clamp-1"
                    : "text-base line-clamp-1"
              }`}
            >
              {title}
            </HeadingEl>
            {description ? (
              <p
                className={`text-white/80 leading-snug m-0 ${
                  size === "lg"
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
  const [paused, setPaused] = useState(false);
  const current = posts[activeIndex] || posts[0];

  useEffect(() => {
    if (!card.autoPlay || posts.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % posts.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [card.autoPlay, posts.length, paused]);

  if (!current) {
    return (
      <SingleActivityTile
        card={card}
        size={featured ? "lg" : "md"}
        index={0}
      />
    );
  }

  const canNavigate = posts.length > 1;
  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + posts.length) % posts.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % posts.length);

  const effectiveOverlay: EvergreenOverlayStyle = card.overlayStyle || "none";
  const containerHeading = card.eyebrow || card.title;

  // Default: clean overlay-free layout (unobstructed cover + crisp opaque bottom info bar)
  if (effectiveOverlay === "none") {
    return (
      <Card
        padding={0}
        className="group relative h-full min-h-0 overflow-hidden transition-shadow duration-200 hover:shadow-md"
      >
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="flex flex-col h-full min-h-0"
        >
          <SmartLink
            href={current.href}
            className={`block relative min-h-0 overflow-hidden bg-[var(--color-background-muted)] no-underline ${
              featured
                ? "aspect-[16/10] md:aspect-auto md:flex-1"
                : "aspect-[16/9] md:aspect-auto md:flex-1"
            }`}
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
          </SmartLink>

          <HStack
            justify="between"
            vAlign="center"
            gap={3}
            paddingInline={featured ? 5 : 4}
            paddingBlock={featured ? 4 : 3}
            width="100%"
            className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-background-surface)]"
          >
            <SmartLink
              href={current.href}
              className="block min-w-0 flex-1 no-underline"
            >
              <VStack gap={0.5} width="100%">
                {(containerHeading || current.dateLabel) && (
                  <HStack gap={1.5} vAlign="center" className="min-w-0">
                    {containerHeading ? (
                      <Text
                        as="h2"
                        type="supporting"
                        color="secondary"
                        maxLines={1}
                        className="m-0 truncate"
                      >
                        {containerHeading}
                      </Text>
                    ) : null}
                    {current.dateLabel ? (
                      <Text
                        type="supporting"
                        color="secondary"
                        maxLines={1}
                        className="shrink-0 truncate"
                      >
                        {containerHeading
                          ? `· ${current.dateLabel}`
                          : current.dateLabel}
                      </Text>
                    ) : null}
                  </HStack>
                )}
                <Heading
                  level={containerHeading ? 3 : 2}
                  maxLines={1}
                  className={`truncate ${featured ? "text-lg" : "text-base"}`}
                >
                  {current.title}
                </Heading>
                {current.excerpt ? (
                  <Text
                    type="supporting"
                    color="secondary"
                    display="block"
                    maxLines={1}
                    className="truncate"
                  >
                    {current.excerpt}
                  </Text>
                ) : null}
              </VStack>
            </SmartLink>

            {canNavigate && (
              <HStack gap={1} vAlign="center" className="shrink-0">
                <IconButton
                  size="sm"
                  variant="ghost"
                  label="上一项"
                  icon={<ChevronLeft className="size-4" />}
                  onClick={goPrev}
                />
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {activeIndex + 1}/{posts.length}
                </Text>
                <IconButton
                  size="sm"
                  variant="ghost"
                  label="下一项"
                  icon={<ChevronRight className="size-4" />}
                  onClick={goNext}
                />
              </HStack>
            )}
          </HStack>
        </div>
      </Card>
    );
  }

  return (
    <Card
      padding={0}
      className="group relative h-full min-h-0 overflow-hidden"
    >
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`relative w-full h-full min-h-0 ${
          featured
            ? "aspect-[16/10] md:aspect-auto"
            : "aspect-[16/9] md:aspect-auto"
        }`}
      >
        {/* Container h2 heading pill on top-left (placed before overlay h3 in DOM order) */}
        {card.title ? (
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1 backdrop-blur-md border border-white/15">
            <h2 className="m-0 text-xs font-semibold tracking-wide text-white leading-tight">
              {card.title}
            </h2>
            {canNavigate && (
              <div className="flex items-center gap-1 pl-1 border-l border-white/20">
                {posts.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`切换到第 ${idx + 1} 篇`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-4 bg-white"
                        : "w-1.5 bg-white/50 hover:bg-white/85"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}

        <SmartLink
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
            eyebrow={
              current.dateLabel
                ? `${card.eyebrow || card.title} · ${current.dateLabel}`
                : card.eyebrow || undefined
            }
            size={featured ? "lg" : "md"}
            overlayStyle={effectiveOverlay}
            headingTag={card.title ? "h3" : "h2"}
          />
        </SmartLink>

        {/* Top-right floating carousel controls */}
        {canNavigate && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur-md border border-white/15 text-white">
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
  const { surface, isDarkSurface } = getToneClasses(card.tone);

  return (
    <Card
      padding={0}
      className={`h-full min-h-0 overflow-hidden border ${surface}`}
    >
      <VStack
        gap={0}
        height="100%"
        justify="between"
        width="100%"
        className="min-h-0"
      >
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
              {card.eyebrow ? (
                <Text
                  type="supporting"
                  color={isDarkSurface ? "inherit" : "secondary"}
                  className="text-[11px] uppercase tracking-wider opacity-75"
                >
                  {card.eyebrow}
                </Text>
              ) : null}
              <Heading
                level={2}
                maxLines={1}
                color={isDarkSurface ? "inherit" : "primary"}
                className={`w-full min-w-0 truncate ${
                  featured ? "text-lg" : "text-base"
                }`}
              >
                {card.title || "精选文章"}
              </Heading>
              {card.description ? (
                <Text
                  type="supporting"
                  color={isDarkSurface ? "inherit" : "secondary"}
                  maxLines={1}
                  display="block"
                  className="w-full min-w-0 truncate opacity-80"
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

          <VStack
            paddingBlock={2}
            paddingInline={2}
            width="100%"
            isScrollable
            className="min-h-0 flex-1"
          >
            {posts.length > 0 ? (
              <List density="compact" hasDividers edge="padded">
                {posts.map((post) => (
                  <ListItem
                    key={post.id}
                    href={post.href}
                    target={post.isExternal ? "_blank" : undefined}
                    rel={post.isExternal ? "noopener noreferrer nofollow" : undefined}
                    label={post.title}
                    startContent={
                      card.showThumbnails ? (
                        <Card padding={0} width={44} variant="muted" className="shrink-0 overflow-hidden">
                          <AspectRatio ratio={16 / 10} fit="cover">
                            <CoverImage
                              src={post.cover_image}
                              fallbackSrc={getFallbackCover(post.id)}
                              alt={post.title}
                              width={88}
                              height={55}
                            />
                          </AspectRatio>
                        </Card>
                      ) : undefined
                    }
                    endContent={
                      post.dateLabel ? (
                        <Text
                          type="supporting"
                          color={isDarkSurface ? "inherit" : "secondary"}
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
            ) : (
              <VStack padding={3}>
                <Text type="supporting" color="secondary">
                  暂未配置列表文章
                </Text>
              </VStack>
            )}
          </VStack>
        </VStack>
      </VStack>
    </Card>
  );
}

function SplitFeatureTile({
  card,
  index,
}: {
  card: ActivityCardData;
  index: number;
}) {
  const fallback = getFallbackCover(card.postId || index + 1);
  const { surface, isDarkSurface } = getToneClasses(card.tone);
  const isImageRight = card.imagePosition === "right";

  return (
    <NextLink
      href={card.href || "#"}
      className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <Card
        padding={0}
        className={`h-full min-h-0 overflow-hidden border transition-shadow duration-200 group-hover:shadow-md ${surface}`}
      >
        <div
          className={`grid grid-cols-1 sm:grid-cols-12 h-full min-h-0 ${
            isImageRight ? "" : ""
          }`}
        >
          <div
            className={`relative sm:col-span-6 aspect-[16/10] sm:aspect-auto overflow-hidden bg-[var(--color-background-muted)] ${
              isImageRight ? "sm:order-2" : "sm:order-1"
            }`}
          >
            <CoverImage
              src={card.imgUrl || undefined}
              fallbackSrc={fallback}
              alt={card.title}
              width={720}
              height={480}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </div>

          <div
            className={`sm:col-span-6 flex flex-col justify-between gap-3 p-5 min-w-0 ${
              isImageRight ? "sm:order-1" : "sm:order-2"
            }`}
          >
            <VStack gap={2} hAlign="start" className="min-w-0">
              {card.eyebrow ? (
                <Badge variant="neutral" label={card.eyebrow} />
              ) : null}
              <Heading
                level={2}
                maxLines={2}
                color={isDarkSurface ? "inherit" : "primary"}
                className="text-xl leading-snug"
              >
                {card.title}
              </Heading>
              {card.description ? (
                <Text
                  type="supporting"
                  color={isDarkSurface ? "inherit" : "secondary"}
                  maxLines={4}
                  as="p"
                  className="leading-relaxed opacity-85"
                >
                  {card.description}
                </Text>
              ) : null}
            </VStack>

            <HStack justify="between" vAlign="center" width="100%">
              {card.info ? (
                <Text
                  type="supporting"
                  color={isDarkSurface ? "inherit" : "secondary"}
                  className="opacity-75"
                >
                  {card.info}
                </Text>
              ) : (
                <span />
              )}
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium transition-transform duration-200 group-hover:translate-x-0.5 ${
                  isDarkSurface
                    ? "text-white"
                    : "text-[var(--color-text-primary)]"
                }`}
              >
                {card.actionName || "阅读详情"}
                <ArrowUpRight className="size-3.5" />
              </span>
            </HStack>
          </div>
        </div>
      </Card>
    </NextLink>
  );
}

function StatQuoteTile({ card }: { card: ActivityCardData }) {
  const { surface, isDarkSurface } = getToneClasses(card.tone || "sage");
  const isCentered = card.align === "center";
  const hasHref = Boolean(card.href && card.href !== "#");

  const inner = (
    <Card
      padding={5}
      className={`h-full min-h-0 overflow-hidden border transition-shadow duration-200 ${
        hasHref ? "group-hover:shadow-md" : ""
      } ${surface}`}
    >
      <VStack
        height="100%"
        justify="between"
        hAlign={isCentered ? "center" : "start"}
        gap={3}
        width="100%"
      >
        <VStack
          gap={1.5}
          hAlign={isCentered ? "center" : "start"}
          width="100%"
        >
          {card.eyebrow ? (
            <span
              className={`text-[11px] font-semibold uppercase tracking-widest ${
                isDarkSurface
                  ? "text-white/70"
                  : "text-[var(--color-text-secondary)]"
              }`}
            >
              {card.eyebrow}
            </span>
          ) : null}

          {card.metricValue ? (
            <HStack gap={2} vAlign="end" wrap="wrap">
              <span
                className={`text-3xl md:text-4xl font-bold tracking-tight tabular-nums ${
                  isDarkSurface
                    ? "text-white"
                    : "text-[var(--color-text-primary)]"
                }`}
              >
                {card.metricValue}
              </span>
              {card.metricLabel ? (
                <Text
                  type="supporting"
                  color={isDarkSurface ? "inherit" : "secondary"}
                  className="opacity-80"
                >
                  {card.metricLabel}
                </Text>
              ) : null}
            </HStack>
          ) : null}

          <Heading
            level={2}
            maxLines={2}
            justify={isCentered ? "center" : "start"}
            color={isDarkSurface ? "inherit" : "primary"}
            className="text-lg leading-snug"
          >
            {card.title}
          </Heading>

          {card.description ? (
            <Text
              type="supporting"
              color={isDarkSurface ? "inherit" : "secondary"}
              justify={isCentered ? "center" : "start"}
              maxLines={3}
              as="p"
              className="leading-relaxed opacity-85"
            >
              {card.description}
            </Text>
          ) : null}
        </VStack>

        {(hasHref || card.info) && (
          <HStack
            justify={isCentered ? "center" : "between"}
            vAlign="center"
            width="100%"
            gap={2}
          >
            {card.info ? (
              <Text
                type="supporting"
                color={isDarkSurface ? "inherit" : "secondary"}
                className="opacity-75"
              >
                {card.info}
              </Text>
            ) : null}
            {hasHref ? (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  isDarkSurface
                    ? "text-white/90"
                    : "text-[var(--color-text-primary)]"
                }`}
              >
                {card.actionName || "进一步了解"}
                <ArrowUpRight className="size-3.5" />
              </span>
            ) : null}
          </HStack>
        )}
      </VStack>
    </Card>
  );

  if (!hasHref) {
    return inner;
  }

  return (
    <NextLink
      href={card.href}
      className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      {inner}
    </NextLink>
  );
}

function LinkGridTile({ card }: { card: ActivityCardData }) {
  const { surface, isDarkSurface } = getToneClasses(card.tone);
  const links = Array.isArray(card.links) ? card.links : [];

  return (
    <Card
      padding={4}
      className={`h-full min-h-0 overflow-hidden border ${surface}`}
    >
      <VStack gap={3} height="100%" width="100%" className="min-h-0">
        <HStack justify="between" vAlign="center" gap={2} width="100%">
          <VStack gap={0.5} className="min-w-0 flex-1">
            {card.eyebrow ? (
              <span
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  isDarkSurface
                    ? "text-white/70"
                    : "text-[var(--color-text-secondary)]"
                }`}
              >
                {card.eyebrow}
              </span>
            ) : null}
            <Heading
              level={2}
              maxLines={1}
              color={isDarkSurface ? "inherit" : "primary"}
              className="text-base"
            >
              {card.title || "快捷入口"}
            </Heading>
            {card.description ? (
              <Text
                type="supporting"
                color={isDarkSurface ? "inherit" : "secondary"}
                maxLines={1}
                className="opacity-80"
              >
                {card.description}
              </Text>
            ) : null}
          </VStack>
          {card.href && card.href !== "#" ? (
            <Link href={card.href} type="supporting" className="shrink-0">
              {card.actionName || "更多"}
            </Link>
          ) : null}
        </HStack>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-h-0 overflow-y-auto content-start">
          {links.length > 0 ? (
            links.map((item) => {
              const isExternal = /^https?:\/\//i.test(item.href);
              return (
                <NextLink
                  key={item.id || item.href + item.label}
                  href={item.href || "#"}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer nofollow" : undefined}
                  className={`group/link flex items-center justify-between gap-2 rounded-lg border px-3 py-2 no-underline transition-colors ${
                    isDarkSurface
                      ? "border-white/15 bg-white/5 hover:bg-white/10 text-white"
                      : "border-[var(--color-border)] bg-[var(--color-background-surface)]/80 hover:bg-[var(--color-background-muted)] text-[var(--color-text-primary)]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm font-medium truncate">
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            isDarkSurface
                              ? "bg-white/15 text-white/90"
                              : "bg-[var(--color-background-muted)] text-[var(--color-text-secondary)]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </div>
                    {item.description ? (
                      <p
                        className={`m-0 text-xs truncate ${
                          isDarkSurface
                            ? "text-white/70"
                            : "text-[var(--color-text-secondary)]"
                        }`}
                      >
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <ArrowUpRight className="size-3.5 shrink-0 opacity-60 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:opacity-100" />
                </NextLink>
              );
            })
          ) : (
            <Text type="supporting" color="secondary">
              暂未添加快捷链接
            </Text>
          )}
        </div>
      </VStack>
    </Card>
  );
}

function SingleActivityTile({
  card,
  size,
  index,
}: {
  card: ActivityCardData;
  size: "lg" | "md" | "sm";
  index: number;
}) {
  const fallback = getFallbackCover(card.postId || index + 1);
  const effectiveOverlay: EvergreenOverlayStyle = card.overlayStyle || "none";

  // Default: clean overlay-free layout (unobstructed cover + crisp opaque bottom info bar)
  if (effectiveOverlay === "none") {
    return (
      <SmartLink
        href={card.href || "#"}
        className="group block h-full min-h-0 no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        <Card
          padding={0}
          className="h-full min-h-0 overflow-hidden transition-shadow duration-200 group-hover:shadow-md"
        >
          <div className="flex flex-col h-full min-h-0">
            <div
              className={`relative min-h-0 overflow-hidden bg-[var(--color-background-muted)] ${
                size === "lg"
                  ? "aspect-[16/10] md:aspect-auto md:flex-1"
                  : "aspect-[16/9] md:aspect-auto md:flex-1"
              }`}
            >
              <CoverImage
                src={card.imgUrl || undefined}
                fallbackSrc={fallback}
                alt={card.title}
                width={size === "lg" ? 960 : 640}
                height={size === "lg" ? 600 : 360}
                priority={index === 0}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            <HStack
              justify="between"
              vAlign="center"
              gap={3}
              paddingInline={size === "lg" ? 5 : 4}
              paddingBlock={size === "lg" ? 4 : 3}
              width="100%"
              className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-background-surface)]"
            >
              <VStack gap={0.5} className="min-w-0 flex-1">
                {card.eyebrow || card.info ? (
                  <Text
                    type="supporting"
                    color="secondary"
                    maxLines={1}
                    className="truncate text-[11px] uppercase tracking-wider"
                  >
                    {[card.eyebrow, card.info].filter(Boolean).join(" · ")}
                  </Text>
                ) : null}
                <Heading
                  level={2}
                  maxLines={1}
                  className={`truncate ${size === "lg" ? "text-lg" : "text-base"}`}
                >
                  {card.title}
                </Heading>
                {card.description ? (
                  <Text
                    type="supporting"
                    color="secondary"
                    display="block"
                    maxLines={1}
                    className="truncate"
                  >
                    {card.description}
                  </Text>
                ) : null}
              </VStack>

              <HStack gap={0.5} vAlign="center" className="shrink-0">
                <Text type="supporting" color="secondary" weight="medium">
                  {card.actionName || "开始探索"}
                </Text>
                <ChevronRight className="size-3.5 text-[var(--color-text-secondary)] transition-transform group-hover:translate-x-0.5" />
              </HStack>
            </HStack>
          </div>
        </Card>
      </SmartLink>
    );
  }

  return (
    <SmartLink
      href={card.href || "#"}
      className="group block h-full min-h-0 no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <Card
        padding={0}
        className="h-full min-h-0 overflow-hidden transition-shadow duration-200 group-hover:shadow-md"
      >
        <div
          className={`relative w-full h-full overflow-hidden bg-[var(--color-background-muted)] ${
            size === "lg"
              ? "aspect-[16/10] md:aspect-auto"
              : "aspect-[16/9] md:aspect-auto"
          }`}
        >
          <CoverImage
            src={card.imgUrl || undefined}
            fallbackSrc={fallback}
            alt={card.title}
            width={size === "lg" ? 960 : 640}
            height={size === "lg" ? 600 : 360}
            priority={index === 0}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {card.info ? (
            <span className="absolute top-3 right-3 z-10 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-medium text-white/95 backdrop-blur-md border border-white/15">
              {card.info}
            </span>
          ) : null}

          <ImageOverlayContent
            title={card.title}
            description={card.description}
            eyebrow={card.eyebrow}
            actionName={card.actionName || "开始探索"}
            size={size}
            overlayStyle={effectiveOverlay}
            headingTag="h2"
          />
        </div>
      </Card>
    </SmartLink>
  );
}

function renderEvergreenBlock(
  card: ActivityCardData,
  index: number,
  colSpan: number,
  rowSpan: number
) {
  const blockType = resolveBlockType(card);
  const isLarge = colSpan >= 6 && rowSpan >= 2;
  const size: "lg" | "md" | "sm" = isLarge
    ? "lg"
    : colSpan >= 5 || rowSpan >= 2
      ? "md"
      : "sm";

  switch (blockType) {
    case "carousel":
      return <ContainerCarousel card={card} featured={isLarge} />;
    case "post-list":
      return <ContainerPostList card={card} featured={isLarge} />;
    case "split-feature":
      return <SplitFeatureTile card={card} index={index} />;
    case "stat-quote":
      return <StatQuoteTile card={card} />;
    case "link-grid":
      return <LinkGridTile card={card} />;
    case "hero-image":
    default:
      return <SingleActivityTile card={card} size={size} index={index} />;
  }
}

export function EvergreenHeroCollage({
  cards,
}: {
  cards: ActivityCardData[];
}) {
  if (cards.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 md:auto-rows-[180px] lg:auto-rows-[196px] gap-4 items-stretch w-full grid-flow-dense">
      {cards.map((card, index) => {
        const { colSpan, rowSpan } = resolveGridSpan(card, index, cards.length);
        return (
          <div
            key={card.id || index}
            className={`h-full min-h-0 overflow-hidden ${COL_SPAN_CLASSES[colSpan]} ${ROW_SPAN_CLASSES[rowSpan]}`}
          >
            {renderEvergreenBlock(card, index, colSpan, rowSpan)}
          </div>
        );
      })}
    </div>
  );
}
