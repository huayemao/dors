import { getAllCategories } from "@/lib/server/categories";
import prisma from "@/lib/prisma";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { TextArea } from "@astryxdesign/core/TextArea";
import { HiddenCatsForm } from "./HiddenCatsForm";
import { NavItemsConfig } from "./ResourceForm";
import { RevalidateButton } from "./RevalidateButton";
import { FooterForm } from "./FooterForm";
import { SecurityForm } from "./SecurityForm";
import { SettingsTabs } from "./SettingsTabs";
import { getOrSeedAdminCredentials } from "@/lib/server/auth/credentials";

export const dynamic = "force-dynamic";

const TABS = [
  { label: "账号安全", value: "security" },
  { label: "缓存", value: "cache" },
  { label: "文章分类", value: "categories" },
  { label: "应用台", value: "navigation" },
  { label: "页脚设置", value: "footer" },
  { label: "原始数据", value: "raw-data" },
];

export default async function AdminSettingsPage(props: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const searchParams = (await props.searchParams) || {};
  const [cats, settings, creds] = await Promise.all([
    getAllCategories({ includeHidden: true }),
    prisma.settings.findMany({
      where: { key: { not: "admin_auth_credentials" } },
    }),
    getOrSeedAdminCredentials(),
  ]);

  const activeTab = searchParams.tab || "security";

  return (
    <VStack gap={5} width="100%" maxWidth={1200}>
      <VStack gap={1} hAlign="start">
        <Heading level={1}>站点设置</Heading>
        <Text type="supporting" color="secondary">
          管理缓存刷新、隐藏分类、应用台、页脚与原始配置数据
        </Text>
      </VStack>

      <SettingsTabs tabs={TABS} activeTab={activeTab} />

      {activeTab === "security" && (
        <Card padding={6} maxWidth={560}>
          <VStack gap={3} hAlign="start" width="100%">
            <Heading level={3}>修改管理员账号与密码</Heading>
            <SecurityForm initialUsername={creds.username} />
          </VStack>
        </Card>
      )}

      {activeTab === "cache" && (
        <Card padding={6} maxWidth={560}>
          <VStack gap={3} hAlign="start">
            <Heading level={3}>缓存管理</Heading>
            <RevalidateButton />
          </VStack>
        </Card>
      )}

      {activeTab === "categories" && (
        <Card padding={6} maxWidth={640}>
          <VStack gap={3} hAlign="start">
            <Heading level={3}>隐藏分类配置</Heading>
            <HiddenCatsForm settings={settings} cats={cats} />
          </VStack>
        </Card>
      )}

      {activeTab === "navigation" && (
        <Card padding={6}>
          <VStack gap={3} hAlign="start">
            <Heading level={3}>应用台配置</Heading>
            <NavItemsConfig settings={settings} />
          </VStack>
        </Card>
      )}

      {activeTab === "footer" && (
        <Card padding={6}>
          <VStack gap={3} hAlign="start">
            <Heading level={3}>页脚配置</Heading>
            <FooterForm settings={settings} />
          </VStack>
        </Card>
      )}

      {activeTab === "raw-data" && (
        <Card padding={6}>
          <VStack gap={3} hAlign="start">
            <Heading level={3}>原始配置 JSON</Heading>
            <TextArea
              label="Settings JSON"
              isLabelHidden
              isReadOnly
              rows={12}
              width="100%"
              value={JSON.stringify(settings, null, 2)}
            />
          </VStack>
        </Card>
      )}
    </VStack>
  );
}
