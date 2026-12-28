import { getTags } from "@/lib/server/tags";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid, GridSpan } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { TagForm } from "./TagForm";

async function Tags(props: { searchParams?: Promise<{ id?: string }> }) {
  const searchParams = (await props.searchParams) || {};
  const editingId = searchParams.id ? Number(searchParams.id) : null;
  const tags = await getTags();
  const isEditing =
    editingId !== null &&
    !Number.isNaN(editingId) &&
    tags.some((t) => t.id === editingId);

  return (
    <VStack gap={5} width="100%" maxWidth={1280}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
        <VStack gap={1} hAlign="start">
          <Heading level={1}>标签管理</Heading>
          <Text type="supporting" color="secondary">
            点击任意标签可进入编辑模式，或在右侧创建新标签
          </Text>
        </VStack>

        {isEditing && (
          <Button label="新建标签" variant="secondary" href="/admin/tags" />
        )}
      </HStack>

      <Grid columns={{ minWidth: 320, max: 3, repeat: "fill" }} gap={4} align="start">
        <GridSpan columns={2}>
          <Card padding={6}>
            <VStack gap={4} hAlign="start">
              <Heading level={3}>全部标签 ({tags.length})</Heading>
              <HStack gap={2} wrap="wrap">
                {tags.map(({ name, id }) => (
                  <Token
                    key={id}
                    label={name || `#${id}`}
                    color={isEditing && id === editingId ? "blue" : "default"}
                    href={`/admin/tags?id=${id}`}
                  />
                ))}
              </HStack>
            </VStack>
          </Card>
        </GridSpan>

        <TagForm
          key={isEditing ? String(editingId) : "create"}
          id={isEditing ? (editingId as number) : 0}
          isEditing={isEditing}
          tags={tags}
        />
      </Grid>
    </VStack>
  );
}

export type Props = {
  isEditing: boolean;
  id: number;
  tags: {
    id: number;
    name: string | null;
  }[];
};

export default Tags;
