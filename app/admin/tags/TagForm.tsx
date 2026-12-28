"use client";

import { useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Tag as TagIcon } from "lucide-react";
import type { Props } from "./page";

export function TagForm({ id, isEditing, tags }: Props) {
  const initialName = tags.find((t) => t.id === id)?.name || "";
  const [name, setName] = useState(isEditing ? initialName : "");
  const trimmed = name.trim();
  const isUnchanged = isEditing && trimmed === initialName.trim();
  const isDuplicate =
    trimmed.length > 0 &&
    tags.some((t) => t.name === trimmed && (!isEditing || t.id !== id));

  return (
    <Card padding={6}>
      <form
        action="/api/createTag"
        method="POST"
        onSubmit={(event) => {
          if (!trimmed || isDuplicate || isUnchanged) {
            event.preventDefault();
          }
        }}
      >
        {isEditing && <input type="hidden" name="id" value={id} />}
        <VStack gap={4}>
          <HStack gap={3} vAlign="center">
            <Icon icon={TagIcon} size="md" color="accent" />
            <VStack gap={0.5} hAlign="start">
              <Heading level={3}>{isEditing ? "编辑标签" : "新建标签"}</Heading>
              <Text type="supporting" color="secondary">
                {isEditing
                  ? `正在修改标签 #${id}（${initialName}）`
                  : "为数字花园添加新的内容标签"}
              </Text>
            </VStack>
          </HStack>

          <TextInput
            label="标签名称"
            htmlName="name"
            isRequired
            placeholder="例如：生产力、阅读、前端..."
            width="100%"
            value={name}
            onChange={setName}
            status={
              isDuplicate
                ? { type: "error", message: "该标签名称已存在" }
                : undefined
            }
            statusVariant="detached"
          />

          <HStack justify="end" gap={2}>
            {isEditing && (
              <Button
                label="取消编辑"
                variant="secondary"
                href="/admin/tags"
              />
            )}
            <Button
              type="submit"
              label={isEditing ? "保存修改" : "创建标签"}
              variant="primary"
              isDisabled={!trimmed || isDuplicate || isUnchanged}
            />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}
