import { Metadata } from "next";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";

import { JsonLd } from "@/components/Base/JsonLd";
import { SITE_META } from "@/constants";
import { getTools } from "@/lib/server/tools";
import { getDateString } from "@/lib/utils";
import {
  ToolsDirectoryClient,
  type ToolDirectoryItem,
} from "./ToolsDirectoryClient";

export const metadata: Metadata = {
  title: "小工具",
  description: "浏览器本地运行的实用在线小工具集合，零安装、免登录、打开即用。",
};

export default async function ToolsIndexPage() {
  const tools = await getTools();

  const items: ToolDirectoryItem[] = tools.map((tool) => ({
    id: tool.id,
    title: tool.title || `Tool #${tool.id}`,
    slug: tool.slug || null,
    excerpt: tool.excerpt || "",
    category: tool.posts_category_links?.[0]?.categories?.name || "常用工具",
    tags: (tool.tags_posts_links || [])
      .map((l) => l.tags?.name || "")
      .filter(Boolean),
    updatedLabel: tool.updated_at ? getDateString(tool.updated_at) : "",
  }));

  const toolsJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "小工具",
        description:
          "浏览器本地运行的实用在线小工具集合，零安装、免登录、打开即用。",
        url: `${SITE_META.url}/tools`,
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
            name: "小工具",
            item: `${SITE_META.url}/tools`,
          },
        ],
      },
    ],
  };

  return (
    <VStack gap={0} width="100%">
      <JsonLd data={toolsJsonLd} />
      {/* Product Suite Hero Band */}
      <Section
        variant="transparent"
        dividers={["bottom"]}
        paddingBlock={10}
        paddingInline={6}
      >
        <Center axis="horizontal">
          <VStack gap={4} hAlign="center" maxWidth={680} width="100%">
            <Badge variant="neutral" label="在线工具箱" />
            <Heading
              level={1}
              type="display-2"
              justify="center"
              textWrap="balance"
            >
              轻量、即开即用的小工具
            </Heading>
            <Text
              type="large"
              color="secondary"
              justify="center"
              textWrap="pretty"
              as="p"
            >
              围绕日常写作、文本处理与开发效率打造的单页小工具，全部在浏览器本地运行，打开即用。
            </Text>
            <HStack gap={2} wrap="wrap" justify="center">
              <Token size="sm" label="浏览器本地处理" />
              <Token size="sm" label="免登录" />
              <Token size="sm" label="零广告" />
            </HStack>
          </VStack>
        </Center>
      </Section>

      {/* Searchable Tool Directory Band */}
      <Section variant="transparent" paddingBlock={10} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1200} className="min-w-0">
            <ToolsDirectoryClient tools={items} />
          </VStack>
        </Center>
      </Section>
    </VStack>
  );
}
