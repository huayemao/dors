"use client";

import React, { useState } from "react";
import { Popover } from "@astryxdesign/core/Popover";
import { Button } from "@astryxdesign/core/Button";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { BookOpen, Compass, Sprout } from "lucide-react";

const GARDEN_PATHS = [
  {
    title: "博客",
    href: "/posts",
    icon: Sprout,
    description: "数字花园之花坛，记录工具探索、读书浅思与即时灵感。",
  },
  {
    title: "知识库",
    href: "/books",
    icon: BookOpen,
    description: "数字花园之果园，将零散认知栽种成体系化的知识果树。",
  },
  {
    title: "导航页",
    href: "/navigation",
    icon: Compass,
    description: "数字花园之小径，以清晰脉络串联高频站点与实用工具。",
  },
] as const;

export function GuideButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      label="探索数字花园"
      placement="below"
      alignment="start"
      presentation="adaptive"
      width={360}
      padding={2}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      content={
        <List density="balanced" hasDividers edge="padded">
          {GARDEN_PATHS.map((item) => (
            <ListItem
              key={item.href}
              href={item.href}
              align="start"
              onClick={() => setIsOpen(false)}
              startContent={<Icon icon={item.icon} color="accent" size="md" />}
              label={item.title}
              description={
                <Text type="supporting" color="secondary">
                  {item.description}
                </Text>
              }
              endContent={<Icon icon="chevronRight" size="sm" color="secondary" />}
            />
          ))}
        </List>
      }
    >
      <Button
        label="开始探索"
        variant="primary"
        size="md"
        endContent={<Icon icon="chevronDown" size="sm" />}
      />
    </Popover>
  );
}
