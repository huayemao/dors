import prisma from "@/lib/prisma";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { FooterForm } from "../settings/FooterForm";

export const dynamic = "force-dynamic";

export default async function AdminFooterPage() {
  const settings = await prisma.settings.findMany({});

  return (
    <VStack gap={5} width="100%" maxWidth={1200}>
      <VStack gap={1} hAlign="start">
        <Heading level={1}>页脚设置</Heading>
        <Text type="supporting" color="secondary">
          配置前台页脚的品牌描述、分栏链接与实时预览
        </Text>
      </VStack>

      <Card padding={6}>
        <FooterForm settings={settings} />
      </Card>
    </VStack>
  );
}
