import prisma from "@/lib/prisma";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { ActivityCardForm } from "@/app/admin/settings/ActivityCardForm";

export const dynamic = "force-dynamic";

export default async function AdminEvergreenPage() {
  const settings = await prisma.settings.findMany({
    where: {
      key: "activity_cards",
    },
  });

  return (
    <VStack gap={5} width="100%" maxWidth={1440}>
      <HStack justify="between" vAlign="end" wrap="wrap" gap={3} width="100%">
        <VStack gap={1} hAlign="start">
          <Heading level={1}>常青圃卡片</Heading>
          <Text type="supporting" color="secondary">
            独立拖拽搭建首页常青圃拼贴布局，自由调整宽高、文章与自定义链接容器
          </Text>
        </VStack>

        <Button
          size="sm"
          variant="secondary"
          label="预览首页"
          href="/"
          target="_blank"
          rel="noopener noreferrer"
        />
      </HStack>

      <Card padding={6}>
        <ActivityCardForm settings={settings} />
      </Card>
    </VStack>
  );
}
