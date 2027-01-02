import { BookOpen } from "lucide-react";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { List, ListItem } from "@astryxdesign/core/List";
import { Icon } from "@astryxdesign/core/Icon";

import { getPost, getRelatedPosts } from "@/lib/server/posts";
import { getBooksByPostId } from "@/lib/server/services/books";
import { getDateString } from "@/lib/utils";
import parseMDX from "@/lib/mdx/parseMDX";
import { getPostLang, getPostStrings } from "@/lib/isomorphic/postLocale";

import PostHead from "../PostHead";
import Prose from "../Base/Prose";
import Aside from "./SideTabs";
import RelatedContent from "./RelatedContent";
import { MobileOutlineSelector } from "./toc";
import { PostLangSync } from "./PostLangSync";

type Props = {
  data: Awaited<ReturnType<typeof getPost>>;
  relatedPosts: Awaited<ReturnType<typeof getRelatedPosts>>;
  books?: Awaited<ReturnType<typeof getBooksByPostId>>;
  canEdit?: boolean;
};

type BookChapterItem = {
  id: number;
  title?: string | null;
  updated_at?: Date | string | null;
};

export default async function Post({
  data: post,
  relatedPosts: posts,
  books,
  canEdit = false,
}: Props) {
  if (!post) {
    return null;
  }

  const { content, toc } = await parseMDX(post);

  const url = (post.cover_image as any)?.src?.large || undefined;
  const blurDataURL = (post.cover_image as any)?.dataURLs?.blur;

  const excerpt = post.excerpt;
  const lang = getPostLang(post.meta);
  const strings = getPostStrings(lang);

  const isBookWithChapters =
    post.type === "book" && Array.isArray(post.posts) && post.posts.length > 0;
  const hasParentBooks = Boolean(books && books.length > 0);

  const bookChapters: BookChapterItem[] = isBookWithChapters
    ? (post.posts as BookChapterItem[])
    : [];

  return (
    <Section variant="transparent" paddingBlock={8} paddingInline={6}>
      <PostLangSync lang={lang} />
      <Center axis="horizontal">
        <HStack
          width="100%"
          maxWidth={1320}
          gap={10}
          vAlign="start"
          justify="center"
          className="print:block"
        >
          {/* Left slot: Book Chapter Directory on book pages, parent Books links on chapter pages, empty symmetric spacer on xl+ otherwise */}
          {isBookWithChapters ? (
            <VStack
              as="aside"
              width={232}
              gap={5}
              className="hidden lg:flex shrink-0 sticky top-[calc(var(--appshell-header-height,64px)+24px)] self-start max-h-[calc(100dvh-var(--appshell-header-height,64px)-48px)] overflow-y-auto print:hidden"
            >
              <VStack gap={3} width="100%">
                <HStack
                  justify="between"
                  vAlign="center"
                  gap={2}
                  width="100%"
                >
                  <Text type="label" color="secondary">
                    {strings.bookToc}
                  </Text>
                  <Text
                    type="supporting"
                    color="secondary"
                    hasTabularNumbers
                  >
                    {strings.totalPosts(bookChapters.length)}
                  </Text>
                </HStack>

                <List density="compact" edge="padded">
                  {bookChapters.map((item) => (
                    <ListItem
                      key={item.id}
                      label={item.title || "未命名章节"}
                      href={`/posts/${item.id}`}
                      isSelected={item.id === post.id}
                    />
                  ))}
                </List>
              </VStack>
            </VStack>
          ) : hasParentBooks && books ? (
            <VStack
              as="aside"
              width={232}
              gap={3}
              className="hidden lg:flex shrink-0 sticky top-[calc(var(--appshell-header-height,64px)+24px)] self-start print:hidden"
            >
              <Text type="label" color="secondary" display="block">
                {strings.inBooks}
              </Text>
              <List density="compact" hasDividers edge="padded">
                {books.map((book) => (
                  <ListItem
                    key={book.id}
                    href={`/posts/${book.id}`}
                    label={book.title || "未命名知识库"}
                    startContent={
                      <BookOpen className="size-4 shrink-0 text-[var(--color-text-secondary)]" />
                    }
                    endContent={
                      <Icon
                        icon="chevronRight"
                        size="sm"
                        color="secondary"
                      />
                    }
                  />
                ))}
              </List>
            </VStack>
          ) : (
            <VStack
              width={232}
              className="hidden xl:flex shrink-0 print:hidden"
            />
          )}

          {/* Main Reading Column */}
          <VStack
            as="article"
            width="100%"
            maxWidth={760}
            gap={8}
            className="min-w-0 flex-1 print:max-w-full print:w-full"
          >
            <PostHead
              post={{ ...post, excerpt }}
              url={url}
              blurDataURL={blurDataURL}
              strings={strings}
              books={books}
              relatedPosts={posts}
              toc={toc}
              canEdit={canEdit}
            />

            {/* Sticky Mobile "On this page" Selector */}
            <MobileOutlineSelector
              toc={toc}
              label={strings.outline}
              placeholder={strings.outlineJump}
            />

            {/* Mobile-only Parent Books Membership */}
            {hasParentBooks && books ? (
              <VStack className="lg:hidden print:hidden" width="100%" gap={1.5}>
                <Text type="supporting" color="secondary" display="block">
                  {strings.inBooks}
                </Text>
                <Card padding={1} className="w-full">
                  <List density="compact" hasDividers edge="padded">
                    {books.map((book) => (
                      <ListItem
                        key={book.id}
                        href={`/posts/${book.id}`}
                        label={book.title || "未命名知识库"}
                        startContent={
                          <BookOpen className="size-4 shrink-0 text-[var(--color-text-secondary)]" />
                        }
                        endContent={
                          <Icon
                            icon="chevronRight"
                            size="sm"
                            color="secondary"
                          />
                        }
                      />
                    ))}
                  </List>
                </Card>
              </VStack>
            ) : null}

            {/* Mobile-only Book Chapter Directory */}
            {isBookWithChapters ? (
              <VStack className="lg:hidden" width="100%">
                <Card padding={4}>
                  <VStack gap={3} width="100%">
                    <HStack
                      justify="between"
                      vAlign="center"
                      gap={2}
                      width="100%"
                    >
                      <Heading level={2} type="display-3">
                        {strings.bookToc}
                      </Heading>
                      <Text
                        type="supporting"
                        color="secondary"
                        hasTabularNumbers
                      >
                        {strings.totalPosts(bookChapters.length)}
                      </Text>
                    </HStack>

                    <Divider />

                    <List density="compact" hasDividers edge="padded">
                      {bookChapters.map((item) => (
                        <ListItem
                          key={item.id}
                          label={item.title || "未命名章节"}
                          href={`/posts/${item.id}`}
                          endContent={
                            item.updated_at ? (
                              <Text
                                type="supporting"
                                color="secondary"
                                hasTabularNumbers
                              >
                                {getDateString(item.updated_at)}
                              </Text>
                            ) : undefined
                          }
                        />
                      ))}
                    </List>
                  </VStack>
                </Card>
              </VStack>
            ) : null}

            {/* MDX Article Body */}
            <Prose className="font-LXGW_WenKai" content={content} />

            {/* Related Articles Grid (no cover images) */}
            <RelatedContent posts={posts} title={strings.relatedContent} />
          </VStack>

          {/* Desktop Sticky Right Rail: Live Outline + Quick Actions */}
          <Aside post={post} posts={posts} toc={toc} canEdit={canEdit} />
        </HStack>
      </Center>
    </Section>
  );
}
