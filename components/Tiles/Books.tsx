import NextLink from "next/link";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { List, ListItem } from "@astryxdesign/core/List";
import { Token } from "@astryxdesign/core/Token";
import { Link } from "@astryxdesign/core/Link";
import { EmptyState } from "@astryxdesign/core/EmptyState";

import { CoverImage } from "@/components/CoverImage";
import { getDateString } from "@/lib/utils";

export type BookSummary = {
  id: number;
  title: string | null;
  excerpt?: string | null;
  cover_image: any;
  posts: Array<{
    id: number;
    title: string | null;
    updated_at: Date | null;
  }>;
  tags?: Array<{ id: number; name: string | null } | null>;
};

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

export function Books({ data }: { data: BookSummary[] }) {
  if (!data.length) {
    return (
      <EmptyState
        isCompact
        title="暂无知识库书册"
        description="整理完成的专题知识库将会陈列在这里。"
      />
    );
  }

  return (
    <Grid
      columns={{ minWidth: 300, max: 3, repeat: "fill" }}
      gap={4}
      align="stretch"
    >
      {data.map((book) => {
        const chapters = Array.isArray(book.posts) ? book.posts : [];
        const bookTags = (book.tags || []).filter(
          (t): t is { id: number; name: string | null } => Boolean(t && t.id)
        );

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

                    <VStack
                      gap={1}
                      paddingInline={4}
                      paddingBlockStart={4}
                      hAlign="start"
                      width="100%"
                    >
                      <HStack
                        justify="between"
                        vAlign="center"
                        width="100%"
                        gap={2}
                      >
                        <Heading
                          level={4}
                          maxLines={1}
                          className="min-w-0 flex-1 truncate"
                        >
                          {book.title || "未命名知识库"}
                        </Heading>
                        <Text
                          type="supporting"
                          color="secondary"
                          hasTabularNumbers
                          className="shrink-0"
                        >
                          {chapters.length > 0 ? `${chapters.length} 篇` : "手册"}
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
                <HStack gap={1} wrap="wrap" className="min-w-0 flex-1">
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
  );
}
