import { Metadata } from "next";
import NextLink from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowDown,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";

import Prose from "@/components/Base/Prose";
import { JsonLd } from "@/components/Base/JsonLd";
import { PostLangSync } from "@/components/Post/PostLangSync";
import { SITE_META } from "@/constants";
import {
  getOgLocale,
  getPostLang,
  getPostStrings,
} from "@/lib/isomorphic/postLocale";
import parseMDX from "@/lib/mdx/parseMDX";
import { getToolByIdOrSlug, getTools } from "@/lib/server/tools";
import { isServerAuthenticated } from "@/lib/server/auth/credentials";
import { getDateString } from "@/lib/utils";
import { ToolHeaderActions } from "./ToolHeaderActions";

type ToolFeature = {
  title: string;
  description: string;
};

const DEFAULT_FEATURES: ToolFeature[] = [
  {
    title: "纯浏览器本地运行",
    description:
      "所有处理逻辑均在你的设备本地完成，不上传任何文本或文件到服务器，安全可控。",
  },
  {
    title: "零延迟即时响应",
    description:
      "无需安装桌面软件或浏览器扩展，输入内容实时生效，支持一键复制与导出。",
  },
  {
    title: "免费开放、免登录",
    description:
      "无广告弹窗与注册门槛，将当前链接加入收藏夹即可随时打开使用。",
  },
];

function extractCustomFeatures(meta: unknown): ToolFeature[] {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    return DEFAULT_FEATURES;
  }
  const raw = (meta as Record<string, unknown>).features;
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_FEATURES;
  }
  const valid = raw
    .filter(
      (item): item is { title: string; description: string } =>
        Boolean(
          item &&
            typeof item === "object" &&
            typeof (item as any).title === "string" &&
            typeof (item as any).description === "string"
        )
    )
    .slice(0, 3);
  return valid.length > 0 ? valid : DEFAULT_FEATURES;
}

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await props.params;
  const tool = await getToolByIdOrSlug(id);

  if (!tool) {
    return notFound();
  }
  if (tool.protected) {
    return redirect("/protected/" + tool.id);
  }

  const lang = getPostLang(tool.meta);
  const strings = getPostStrings(lang);
  const categoryName = tool.posts_category_links?.[0]?.categories?.name || "";
  const title = [tool.title, categoryName].filter(Boolean).join(" - ");
  const keywords = tool.tags_posts_links
    .map((l) => l.tags?.name || "")
    .concat([tool.title || "", categoryName, SITE_META.author.name])
    .filter(Boolean);

  return {
    title: lang ? { absolute: `${title} | ${strings.siteName}` } : title,
    description: tool.excerpt || undefined,
    abstract: tool.excerpt || undefined,
    keywords,
    alternates: {
      canonical: `/tools/${tool.slug || tool.id}`,
    },
    openGraph: {
      locale: getOgLocale(lang),
      description: tool.excerpt || "",
    },
    ...(lang
      ? {
          other: {
            "content-language": lang,
          },
        }
      : {}),
  };
}

export default async function ToolDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const [tool, allTools, isAdmin] = await Promise.all([
    getToolByIdOrSlug(id),
    getTools(),
    isServerAuthenticated(),
  ]);

  if (!tool) {
    return notFound();
  }
  if (tool.protected) {
    return redirect("/protected/" + tool.id);
  }

  const { content } = await parseMDX(tool);
  const lang = getPostLang(tool.meta);
  const categoryName =
    tool.posts_category_links?.[0]?.categories?.name || "实用工具";
  const tags = (tool.tags_posts_links || [])
    .map((l) => l.tags)
    .filter((t): t is NonNullable<typeof t> => Boolean(t && t.id && t.name));
  const updatedLabel = tool.updated_at ? getDateString(tool.updated_at) : "";
  const features = extractCustomFeatures(tool.meta);
  const featureIcons = [ShieldCheck, Zap, Sparkles];

  const switcherItems = allTools.map((t) => ({
    id: t.id,
    title: t.title || `Tool #${t.id}`,
    excerpt: t.excerpt || "",
    href: `/tools/${t.slug || t.id}`,
    category: t.posts_category_links?.[0]?.categories?.name || "常用工具",
  }));

  // Prioritize same-category tools for the bottom showcase band
  const otherTools = allTools
    .filter((t) => t.id !== tool.id)
    .sort((a, b) => {
      const aSame =
        a.posts_category_links?.[0]?.categories?.name === categoryName ? 0 : 1;
      const bSame =
        b.posts_category_links?.[0]?.categories?.name === categoryName ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, 6);

  const canonicalUrl = `${SITE_META.url}/tools/${tool.slug || tool.id}`;
  const toolJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.title || `Tool #${tool.id}`,
        description: tool.excerpt || undefined,
        url: canonicalUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        inLanguage: lang || "zh-CN",
        ...(tool.updated_at
          ? { dateModified: new Date(tool.updated_at).toISOString() }
          : {}),
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CNY",
        },
        author: { "@id": `${SITE_META.url}/#person` },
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
            name: "小工具",
            item: `${SITE_META.url}/tools`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.title || `Tool #${tool.id}`,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <VStack gap={0} width="100%">
      <JsonLd data={toolJsonLd} />
      <PostLangSync lang={lang} />

      {/* Band 1: Standalone Product Landing Hero */}
      <Section variant="transparent" paddingBlock={8} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1120} gap={8} className="min-w-0">
            {/* Top Utility Bar: Breadcrumbs + All Tools Drawer + Share */}
            <HStack
              justify="between"
              vAlign="center"
              wrap="wrap"
              gap={3}
              width="100%"
            >
              <Breadcrumbs variant="supporting">
                <BreadcrumbItem href="/">首页</BreadcrumbItem>
                <BreadcrumbItem href="/tools">小工具</BreadcrumbItem>
                <BreadcrumbItem isCurrent>{categoryName}</BreadcrumbItem>
              </Breadcrumbs>

              <ToolHeaderActions
                currentId={tool.id}
                allTools={switcherItems}
                canEdit={isAdmin}
                editHref={`/admin/posts/${tool.id}`}
              />
            </HStack>

            {/* Centered Editorial Product Hero */}
            <Center axis="horizontal">
              <VStack gap={4} hAlign="center" maxWidth={760} width="100%">
                <HStack gap={2} vAlign="center" justify="center" wrap="wrap">
                  <Badge variant="neutral" label={categoryName} />
                  {updatedLabel && (
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      更新于 {updatedLabel}
                    </Text>
                  )}
                </HStack>

                <Heading
                  level={1}
                  type="display-2"
                  justify="center"
                  textWrap="balance"
                >
                  {tool.title}
                </Heading>

                {tool.excerpt && (
                  <Text
                    type="large"
                    color="secondary"
                    justify="center"
                    textWrap="pretty"
                    as="p"
                  >
                    {tool.excerpt}
                  </Text>
                )}

                <HStack
                  gap={3}
                  wrap="wrap"
                  justify="center"
                  vAlign="center"
                  className="pt-1"
                >
                  <Button
                    size="md"
                    variant="primary"
                    label="立即开始使用"
                    href="#tool-stage"
                    endContent={<ArrowDown className="size-4" />}
                  />
                  <Button
                    size="md"
                    variant="secondary"
                    label="浏览全部工具"
                    href="/tools"
                  />
                </HStack>

                {tags.length > 0 && (
                  <HStack gap={1.5} wrap="wrap" justify="center">
                    {tags.map((tag) => (
                      <NextLink
                        key={tag.id}
                        href={`/tags/${tag.id}`}
                        className="no-underline"
                      >
                        <Token size="sm" label={tag.name!} />
                      </NextLink>
                    ))}
                  </HStack>
                )}
              </VStack>
            </Center>
          </VStack>
        </Center>
      </Section>

      {/* Band 2: Elevated Interactive Product Workbench Stage */}
      <Section
        variant="muted"
        dividers={["top", "bottom"]}
        paddingBlock={10}
        paddingInline={6}
      >
        <Center axis="horizontal">
          <VStack
            as="article"
            id="tool-stage"
            width="100%"
            maxWidth={1080}
            className="min-w-0 scroll-mt-20"
          >
            <Prose content={content} className="max-w-full" />
          </VStack>
        </Center>
      </Section>

      {/* Band 3: Product Value Highlights */}
      <Section variant="transparent" paddingBlock={10} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1080} gap={5}>
            <VStack gap={1} hAlign="center" width="100%">
              <Heading level={2} justify="center">
                为什么选择这款在线工具
              </Heading>
              <Text type="supporting" color="secondary" justify="center">
                保持极简专注，把时间留给真正重要的工作
              </Text>
            </VStack>

            <Grid
              columns={{ minWidth: 260, max: 3, repeat: "fill" }}
              gap={4}
              width="100%"
              align="stretch"
            >
              {features.map((feat, idx) => {
                const IconComp = featureIcons[idx % featureIcons.length];
                return (
                  <Card key={feat.title} padding={5} className="h-full">
                    <VStack gap={3} hAlign="start" width="100%">
                      <Card
                        variant="muted"
                        padding={2}
                        className="flex items-center justify-center"
                      >
                        <IconComp className="size-4 text-[var(--color-text-primary)]" />
                      </Card>
                      <VStack gap={1} width="100%">
                        <Text type="body" weight="semibold">
                          {feat.title}
                        </Text>
                        <Text
                          type="supporting"
                          color="secondary"
                          as="p"
                          textWrap="pretty"
                        >
                          {feat.description}
                        </Text>
                      </VStack>
                    </VStack>
                  </Card>
                );
              })}
            </Grid>
          </VStack>
        </Center>
      </Section>

      {/* Band 4: More Tools Product Cross-Links */}
      {otherTools.length > 0 && (
        <Section
          variant="muted"
          dividers={["top"]}
          paddingBlock={10}
          paddingInline={6}
        >
          <Center axis="horizontal">
            <VStack width="100%" maxWidth={1080} gap={5}>
              <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
                <VStack gap={0.5}>
                  <Heading level={2}>更多实用小工具</Heading>
                  <Text type="supporting" color="secondary">
                    探索工具箱中的其他单页效率工具
                  </Text>
                </VStack>
                <Button
                  size="sm"
                  variant="secondary"
                  label="全部小工具"
                  href="/tools"
                />
              </HStack>

              <Grid
                columns={{ minWidth: 260, max: 3, repeat: "fill" }}
                gap={4}
                width="100%"
                align="stretch"
              >
                {otherTools.map((item) => {
                  const cat =
                    item.posts_category_links?.[0]?.categories?.name ||
                    "常用工具";
                  return (
                    <NextLink
                      key={item.id}
                      href={`/tools/${item.slug || item.id}`}
                      className="group block h-full no-underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    >
                      <Card
                        padding={4}
                        className="h-full transition-all duration-200 group-hover:shadow-md group-hover:-translate-y-0.5"
                      >
                        <VStack
                          gap={3}
                          width="100%"
                          height="100%"
                          justify="between"
                        >
                          <VStack gap={2} width="100%">
                            <HStack
                              justify="between"
                              vAlign="center"
                              width="100%"
                            >
                              <HStack gap={1.5} vAlign="center">
                                <Wrench className="size-3.5 text-[var(--color-text-secondary)]" />
                                <Badge variant="neutral" label={cat} />
                              </HStack>
                              <ArrowUpRight className="size-3.5 text-[var(--color-text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </HStack>
                            <Text
                              type="body"
                              weight="semibold"
                              display="block"
                              maxLines={1}
                              className="truncate"
                            >
                              {item.title || `Tool #${item.id}`}
                            </Text>
                            {item.excerpt && (
                              <Text
                                type="supporting"
                                color="secondary"
                                display="block"
                                maxLines={2}
                                as="p"
                              >
                                {item.excerpt}
                              </Text>
                            )}
                          </VStack>
                        </VStack>
                      </Card>
                    </NextLink>
                  );
                })}
              </Grid>
            </VStack>
          </Center>
        </Section>
      )}
    </VStack>
  );
}
