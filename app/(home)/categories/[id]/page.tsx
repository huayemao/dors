import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { EmptyState } from "@astryxdesign/core/EmptyState";

import {
  ArticleLibraryCard,
  GardenFeedPost,
} from "@/app/(home)/HomeGardenFeed";
import { JsonLd } from "@/components/Base/JsonLd";
import { SITE_META } from "@/constants";
import { isBuildPhase } from "@/lib/prisma";
import { getAllCategories } from "@/lib/server/categories";
import { getPosts, getProcessedPosts } from "@/lib/server/posts";
import { getDateString } from "@/lib/utils";

export const revalidate = 3600;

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

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const cats = await getAllCategories({ includeHidden: true });
  const cat = cats.find((e) => e.id == parseInt(params.id));

  if (!cat) {
    return { title: "分类" };
  }

  const desc = (cat.meta as { description?: string } | null)?.description || "";

  return {
    title: `${cat.name} —— 分类`,
    description: desc,
    abstract: desc,
    keywords: [cat.name || "分类"],
  };
}

export default async function PostsByCategory(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const categoryId = parseInt(params.id);

  const [cats, rawPosts] = await Promise.all([
    getAllCategories({ includeHidden: true }),
    getPosts({
      includeHiddenCategories: true,
      categoryId,
      type: "normal",
      perPage: 600,
      protected: false,
    }),
  ]);

  const cat = cats.find((e) => e.id === categoryId);
  if (!cat) {
    return notFound();
  }

  const posts = await getProcessedPosts(rawPosts, { imageSize: "large" });
  const description =
    (cat.meta as { description?: string } | null)?.description || "";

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
      excerpt: stripPlainExcerpt(post.excerpt) || stripPlainExcerpt(post.content),
      coverSrc: post.cover_image || post.url,
      blurDataURL: post.blurDataURL,
      dateLabel: formatDateLabel(post),
      categoryId: firstCat?.id ?? null,
      categoryName: firstCat?.name ?? null,
      tags: postTags,
    };
  });

  const categoryUrl = `${SITE_META.url}/categories/${cat.id}`;
  const categoryJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: cat.name || "未命名分类",
        description:
          description ||
          `共收录 ${normalizedPosts.length} 篇「${cat.name}」文章`,
        url: categoryUrl,
        inLanguage: "zh-CN",
        isPartOf: { "@id": `${SITE_META.url}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "首页",
            item: SITE_META.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "分类和标签",
            item: `${SITE_META.url}/tags`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: cat.name || "分类",
            item: categoryUrl,
          },
        ],
      },
    ],
  };

  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={6}>
      <JsonLd data={categoryJsonLd} />
      <Center axis="horizontal">
        <VStack width="100%" maxWidth={1280} gap={8}>
          <VStack gap={3} width="100%">
            <Breadcrumbs variant="supporting">
              <BreadcrumbItem href="/">首页</BreadcrumbItem>
              <BreadcrumbItem href="/tags">分类和标签</BreadcrumbItem>
              <BreadcrumbItem isCurrent>{cat.name || "分类"}</BreadcrumbItem>
            </Breadcrumbs>

            <HStack justify="between" vAlign="end" wrap="wrap" gap={3}>
              <VStack gap={1.5}>
                <Heading level={1} type="display-3">
                  {cat.name || "未命名分类"}
                </Heading>
                <Text type="supporting" color="secondary" as="p">
                  {description ||
                    `共收录 ${normalizedPosts.length} 篇「${cat.name}」文章`}
                </Text>
              </VStack>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                共 {normalizedPosts.length} 篇
              </Text>
            </HStack>
            <Divider />
          </VStack>

          {normalizedPosts.length === 0 ? (
            <EmptyState
              isCompact
              title="该分类下暂无文章"
              description="可以前往分类和标签页浏览其他主题。"
            />
          ) : (
            <Grid
              columns={{ minWidth: 240, max: 4, repeat: "fill" }}
              gap={4}
              align="stretch"
            >
              {normalizedPosts.map((post) => (
                <ArticleLibraryCard key={post.id} post={post} />
              ))}
            </Grid>
          )}
        </VStack>
      </Center>
    </Section>
  );
}

export async function generateStaticParams() {
  if (isBuildPhase) {
    return [];
  }
  const cats = await getAllCategories();
  return cats.map((cat) => ({
    id: String(cat.id),
  }));
}
