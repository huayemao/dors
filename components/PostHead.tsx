import { ImageProps } from "next/image";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Token } from "@astryxdesign/core/Token";
import { Divider } from "@astryxdesign/core/Divider";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import type { Toc } from "@stefanprobst/rehype-extract-toc";

import { getPost } from "@/lib/server/posts";
import { getBooksByPostId } from "@/lib/server/services/books";
import { getDateString } from "@/lib/utils";
import {
  getPostLang,
  getPostStrings,
  type PostUIStrings,
} from "@/lib/isomorphic/postLocale";
import { CoverImage } from "./CoverImage";
import { BackButton } from "./Post/BackButton";
import { ActionButton } from "./Post/ActionButton";

type AvatarInfo = {
  alt: string;
  src?: ImageProps["src"];
};

type PostData = Partial<Awaited<ReturnType<typeof getPost>>>;

interface Props {
  post: PostData;
  url?: ImageProps["src"];
  blurDataURL?: string;
  avatar?: AvatarInfo;
  strings?: PostUIStrings;
  books?: Awaited<ReturnType<typeof getBooksByPostId>>;
  relatedPosts?: any[];
  toc?: Toc | null;
  canEdit?: boolean;
}

const PostHead = ({
  post,
  url,
  blurDataURL,
  strings: passedStrings,
  books,
  relatedPosts,
  toc,
  canEdit = false,
}: Props) => {
  const lang = getPostLang(post?.meta);
  const strings = passedStrings ?? getPostStrings(lang);
  const cat = post?.posts_category_links?.[0]?.categories;
  const primaryBook = books && books.length > 0 ? books[0] : null;
  const isBook = post?.type === "book";

  const hasConfiguredCover = Boolean(
    (post?.cover_image as any)?.src?.large ||
      (post?.cover_image as any)?.src?.small ||
      (post?.cover_image as any)?.dataURLs?.small ||
      (typeof url === "string" &&
        url.length > 0 &&
        !url.endsWith("/img/covers/cover-1.svg"))
  );

  const isFirstCreated =
    Boolean(post?.updated_at) &&
    post?.updated_at?.toString() === post?.created_at?.toString();
  const dateLabel = post?.updated_at
    ? isFirstCreated
      ? strings.createdAt(getDateString(post.updated_at))
      : strings.updatedAt(getDateString(post.updated_at))
    : "";

  const validTags = (post?.tags || []).filter(
    (t): t is NonNullable<typeof t> => Boolean(t && t.id && t.name)
  );

  return (
    <VStack gap={6} width="100%">
      {/* Top Navigation: Back + Breadcrumbs + Mobile Outline/Actions Drawer */}
      <HStack
        justify="between"
        vAlign="center"
        gap={3}
        width="100%"
        wrap="wrap"
        className="print:hidden"
      >
        <HStack gap={2} vAlign="center" wrap="wrap">
          <BackButton label={strings.back} />
          <Text type="supporting" color="disabled">
            ·
          </Text>
          <Breadcrumbs variant="supporting">
            <BreadcrumbItem href="/">{strings.home}</BreadcrumbItem>
            {isBook ? (
              <BreadcrumbItem href="/books">{strings.books}</BreadcrumbItem>
            ) : primaryBook ? (
              <BreadcrumbItem href={`/posts/${primaryBook.id}`}>
                {primaryBook.title || strings.books}
              </BreadcrumbItem>
            ) : cat ? (
              <BreadcrumbItem href={`/categories/${cat.id}`}>
                {cat.name}
              </BreadcrumbItem>
            ) : null}
            <BreadcrumbItem isCurrent>
              {isBook
                ? strings.bookCrumb
                : primaryBook && cat?.name
                  ? cat.name
                  : strings.articleCrumb}
            </BreadcrumbItem>
          </Breadcrumbs>
        </HStack>

        <ActionButton
          post={post}
          posts={relatedPosts}
          toc={toc}
          canEdit={canEdit}
        />
      </HStack>

      {/* Framed 16:9 Cover Art (placed above title header) */}
      {hasConfiguredCover ? (
        <VStack
          width="100%"
          className="overflow-hidden rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
        >
          <AspectRatio ratio={16 / 9}>
            <CoverImage
              src={post?.cover_image || (typeof url === "string" ? url : undefined)}
              blurDataURL={blurDataURL}
              alt={post?.title || "Article cover"}
              width={960}
              height={540}
              priority
              className="h-full w-full object-cover"
            />
          </AspectRatio>
        </VStack>
      ) : null}

      {/* Editorial Title, Subtitle, Byline, and Tags */}
      <VStack gap={4} width="100%">
        <Heading level={1} type="display-2" textWrap="pretty">
          {post?.title}
        </Heading>

        {post?.excerpt ? (
          <Text
            type="large"
            weight="normal"
            color="secondary"
            as="p"
            display="block"
            textWrap="pretty"
          >
            {post.excerpt}
          </Text>
        ) : null}

        {/* Author & Metadata Byline (Astryx AuthorByline pattern) */}
        <HStack gap={3} vAlign="center" wrap="wrap">
          <HStack gap={2} vAlign="center">
            <Avatar
              src="/img/profile.svg"
              name={strings.authorName}
              size="sm"
              tooltip={false}
            />
            <Text type="supporting" weight="medium">
              {strings.authorName}
            </Text>
          </HStack>

          {cat ? (
            <>
              <Text type="supporting" color="disabled">
                ·
              </Text>
              <Link
                href={`/categories/${cat.id}`}
                type="supporting"
                color="secondary"
              >
                {cat.name}
              </Link>
            </>
          ) : null}

          {dateLabel ? (
            <>
              <Text type="supporting" color="disabled">
                ·
              </Text>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {dateLabel}
              </Text>
            </>
          ) : null}

          {post?.wordCount ? (
            <>
              <Text type="supporting" color="disabled">
                ·
              </Text>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {strings.wordCount(post.wordCount)}
              </Text>
            </>
          ) : null}
        </HStack>

        {validTags.length > 0 ? (
          <HStack gap={1.5} wrap="wrap" className="print:hidden">
            {validTags.map((t) => (
              <Token
                key={t.id}
                size="sm"
                label={t.name as string}
                href={`/tags/${t.id}`}
              />
            ))}
          </HStack>
        ) : null}

        <Divider />
      </VStack>
    </VStack>
  );
};

export default PostHead;
