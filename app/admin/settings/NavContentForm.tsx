"use client";

import { useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";

export function NavContentForm({ initialValue }: { initialValue: string }) {
  const [value, setValue] = useState(initialValue);

  return (
    <form action="/api/settings" method="POST">
      <input type="hidden" name="key" value="nav_content_post_id" />
      <VStack gap={4}>
        <Heading level={3}>导航页内容对应文章 ID</Heading>
        <TextInput
          label="Post ID"
          htmlName="value"
          inputMode="numeric"
          placeholder="请输入文章数字 ID"
          width="100%"
          value={value}
          onChange={setValue}
        />
        <HStack justify="end">
          <Button type="submit" label="保存设置" variant="primary" />
        </HStack>
      </VStack>
    </form>
  );
}
