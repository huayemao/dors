import { notFound } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";

import { Footer } from "@/components/Footer";
import { getNavContent, parsedNavigationPage } from "@/lib/server/navigation";
import ToolBar from "./ToolBar";
import GridItems from "./GridItems";

export const maxDuration = 25;

export default async function Navigation() {
  const res = await getNavContent();

  if (!res || !res.post?.content) {
    return notFound();
  }

  const content = await parsedNavigationPage(JSON.parse(res.post.content));

  return (
    <>
      <Section variant="transparent" paddingBlock={10} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1280} gap={8}>
            <VStack gap={3} width="100%">
              <HStack justify="between" vAlign="end" wrap="wrap" gap={3}>
                <VStack gap={1.5}>
                  <Heading level={1} type="display-3">
                    花野猫的导航页
                  </Heading>
                  <Text type="supporting" color="secondary" as="p">
                    数字花园之小径，汇集常用工具、精选站点与灵感索引
                  </Text>
                </VStack>
                <ToolBar postId={res.postId} />
              </HStack>
              <Divider />
            </VStack>

            <GridItems content={content} />
          </VStack>
        </Center>
      </Section>
      <Footer />
    </>
  );
}
