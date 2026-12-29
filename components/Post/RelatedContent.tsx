import NextLink from "next/link";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { List, ListItem } from "@astryxdesign/core/List";
import { Icon } from "@astryxdesign/core/Icon";

import { getDateString } from "@/lib/utils";

type Props = {
  posts?: any[];
  title?: string;
  variant?: "grid" | "compact";
  onNavigate?: () => void;
};

function formatPostDate(post: any): string {
  if (!post?.updated_at) return "";
  return getDateString(post.updated_at as Date);
}

export default function RelatedContent({
  posts,
  title = "相关内容",
  variant = "grid",
  onNavigate,
}: Props) {
  if (!posts || posts.length === 0) {
    return null;
  }

  if (variant === "compact") {
    return (
      <VStack gap={2} width="100%">
        <Text type="label" color="secondary" display="block">
          {title}
        </Text>
        <List density="compact" hasDividers edge="padded">
          {posts.map((item) => (
            <ListItem
              key={item.id}
              label={item.title || "未命名文章"}
              description={formatPostDate(item) || undefined}
              href={`/posts/${item.id}`}
              onClick={onNavigate}
              endContent={
                <Icon icon="chevronRight" size="sm" color="secondary" />
              }
            />
          ))}
        </List>
      </VStack>
    );
  }

  return (
    <VStack gap={6} width="100%" className="print:hidden">
      <Divider />
      <Heading level={2} type="display-3">
        {title}
      </Heading>
      <Grid columns={{ minWidth: 280, repeat: "fill" }} gap={3}>
        {posts.map((item) => {
          const dateStr = formatPostDate(item);

          return (
            <NextLink
              key={item.id}
              href={`/posts/${item.id}`}
              className="group block h-full no-underline"
            >
              <Card
                variant="muted"
                padding={3}
                className="h-full transition-colors group-hover:border-[var(--color-border-strong,var(--color-text-secondary))]"
              >
                <HStack gap={3} vAlign="center" justify="between" width="100%">
                  <VStack gap={1} className="min-w-0 flex-1">
                    <Text
                      type="body"
                      weight="medium"
                      display="block"
                      maxLines={1}
                      hasTruncateTooltip={false}
                      className="w-full min-w-0 truncate"
                    >
                      {item.title || "未命名文章"}
                    </Text>
                    {dateStr && (
                      <Text
                        type="supporting"
                        color="secondary"
                        display="block"
                        hasTabularNumbers
                      >
                        {dateStr}
                      </Text>
                    )}
                  </VStack>
                  <Icon icon="chevronRight" size="sm" color="secondary" />
                </HStack>
              </Card>
            </NextLink>
          );
        })}
      </Grid>
    </VStack>
  );
}
