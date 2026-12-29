import { Metadata } from "next";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";

import { CatsAndTags } from "@/components/CatsAndTags";

export default async function TagsPage() {
  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={6}>
      <Center axis="horizontal">
        <VStack width="100%" maxWidth={1280} gap={8}>
          <VStack gap={3} width="100%">
            <VStack gap={1.5}>
              <Heading level={1} type="display-3">
                分类和标签
              </Heading>
              <Text type="supporting" color="secondary" as="p">
                按主题分类或关键词标签浏览花园中的全部文章
              </Text>
            </VStack>
            <Divider />
          </VStack>

          <CatsAndTags />
        </VStack>
      </Center>
    </Section>
  );
}

export const metadata: Metadata = {
  title: "分类和标签",
  description: "查看所有分类和标签",
};
