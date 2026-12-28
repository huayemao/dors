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
import { ActivityCardForm } from "./ActivityCardForm";
import { FooterForm } from "./FooterForm";
import { SettingsTabs } from "./SettingsTabs";
import { NavContentForm } from "./NavContentForm";

export const dynamic = "force-dynamic";

const TABS = [
  { label: "缓存", value: "cache" },
  { label: "文章分类", value: "categories" },
  { label: "应用台", value: "navigation" },
  { label: "常青圃卡片", value: "activity-cards" },
  { label: "页脚设置", value: "footer" },
  { label: "导航页内容", value: "nav-content" },
  { label: "原始数据", value: "raw-data" },
];

export default async function AdminSettingsPage(props: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const searchParams = (await props.searchParams) || {};
  const cats = await getAllCategories({ includeHidden: true });
  const settings = await prisma.settings.findMany({});

  const activeTab = searchParams.tab || "cache";
  const navContentSetting = settings.find(
    (e) => e.key === "nav_content_post_id"
  )?.value as number[] | undefined;
  const navPostId = String(navContentSetting?.[0] ?? "");

  return (
    <VStack gap={5} width="100%" maxWidth={1200}>
      <VStack gap={1} hAlign="start">
        <Heading level={1}>站点设置</Heading>
        <Text type="supporting" color="secondary">
          管理缓存刷新、隐藏分类、常青圃项目卡片、页脚与原始配置数据
        </Text>
      </VStack>

      <SettingsTabs tabs={TABS} activeTab={activeTab} />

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

      {activeTab === "activity-cards" && (
        <Card padding={6}>
          <VStack gap={3} hAlign="start">
            <Heading level={3}>常青圃卡片配置</Heading>
            <ActivityCardForm settings={settings} />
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

      {activeTab === "nav-content" && (
        <Card padding={6} maxWidth={480}>
          <NavContentForm initialValue={navPostId} />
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
