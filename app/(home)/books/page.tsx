import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";

import { Books, BookSummary } from "@/components/Tiles/Books";
import { SITE_META } from "@/constants";
import { getPosts } from "@/lib/server/posts";

export const revalidate = 1200;

export const metadata = {
  title: "知识库（果园）",
  description:
    "果园便沉淀着花野猫先生在数字花园中耕耘的硕果。这里是知识收纳地，博主将零散认知、实用技能、深度思考 “栽种” 成果树，经时间打磨褪去杂乱，留下扎实养分。访客无需在信息中寻觅，抬手便能采摘解决问题、充盈认知的 “果实”。",
  keywords: ["数字花园", "知识库", "知识管理", "知识分享", "对抗浅薄"],
};

export default async function BooksPage() {
  const books = (await getPosts({
    type: "book",
    includeHiddenCategories: true,
    includeFeatured: true,
    unpaginated: true,
  })) as BookSummary[];

  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={6}>
      <Center axis="horizontal">
        <VStack width="100%" maxWidth={1280} gap={8}>
          <VStack gap={3} width="100%">
            <HStack justify="between" vAlign="end" wrap="wrap" gap={3}>
              <VStack gap={1.5}>
                <Heading level={1} type="display-3">
                  知识库（果园）
                </Heading>
                <Text type="supporting" color="secondary" as="p">
                  {SITE_META.introduction}
                </Text>
              </VStack>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                共 {books.length} 册
              </Text>
            </HStack>
            <Divider />
          </VStack>

          <Books data={books} />
        </VStack>
      </Center>
    </Section>
  );
}
