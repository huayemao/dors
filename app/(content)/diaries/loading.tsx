import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { SITE_META } from "@/constants";

export default function DiariesLoading() {
  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={6}>
      <Center axis="horizontal">
        <VStack width="100%" maxWidth={1280} gap={8}>
          {/* Mobile month selector loading */}
          <VStack className="lg:hidden" width="100%">
            <Card padding={4}>
              <VStack gap={3}>
                <Heading level={2}>月份</Heading>
                <HStack gap={2} wrap="wrap">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} width={76} height={30} radius="rounded" index={i} />
                  ))}
                </HStack>
              </VStack>
            </Card>
          </VStack>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start w-full">
            {/* Desktop month selector loading */}
            <VStack gap={4} className="hidden lg:flex sticky top-24">
              <Heading level={1} type="display-3">
                {SITE_META.author.name}的日记归档
              </Heading>
              <Text type="supporting" color="secondary" as="p">
                这里记录了每个月的点滴生活，点击月份可以快速跳转到对应的日记集合。
              </Text>
              <VStack gap={3} width="100%">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} width="72%" height={20} radius={2} index={i} />
                ))}
              </VStack>
            </VStack>

            {/* Diary list loading */}
            <VStack gap={6} width="100%" maxWidth={720}>
              <Skeleton width={180} height={30} radius={2} index={0} />
              <VStack gap={4} width="100%">
                {[0, 1, 2].map((i) => (
                  <Card key={i} padding={5} className="w-full">
                    <VStack gap={3} width="100%">
                      <Skeleton width={140} height={22} radius={2} index={i} />
                      <VStack gap={2} width="100%">
                        <Skeleton width="100%" height={16} radius={1} index={i} />
                        <Skeleton width="84%" height={16} radius={1} index={i + 1} />
                        <Skeleton width="68%" height={16} radius={1} index={i + 2} />
                      </VStack>
                    </VStack>
                  </Card>
                ))}
              </VStack>
            </VStack>
          </div>
        </VStack>
      </Center>
    </Section>
  );
}
