"use client";

import { Film, Paperclip, Plus, Share2, Smile, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { IconButton } from "@astryxdesign/core/IconButton";
import { EmojiPanel } from "../EmojiPanel";
import { UploadPanel } from "./UploadPanel";
import { withModal } from "./withModal";
import type { InsertComponentTab } from "./InsertComponentModal";

export const addActionRoutes = [
  {
    path: "upload",
    Component: withModal(UploadPanel, "文件"),
  },
  {
    path: "emoji",
    Component: withModal(EmojiPanel, "常用表情符号"),
  },
];

export const AddAction = ({
  base = "./",
  onOpenInsert,
}: {
  base?: string;
  onOpenInsert?: (tab: InsertComponentTab) => void;
}) => {
  const nav = useNavigate();

  return (
    <DropdownMenu
      alignment="end"
      menuWidth={200}
      renderTrigger={(triggerProps) => (
        <IconButton
          {...triggerProps}
          size="sm"
          variant="secondary"
          label="更多插入项"
          tooltip="插入附件、视频、社媒卡片、文件或表情"
          icon={<Plus className="size-4" />}
        />
      )}
      items={[
        ...(onOpenInsert
          ? [
              {
                label: "插入附件卡片",
                icon: <Paperclip className="size-4" />,
                onClick: () => onOpenInsert("attachment"),
              },
              {
                label: "插入视频卡片",
                icon: <Film className="size-4" />,
                onClick: () => onOpenInsert("video"),
              },
              {
                label: "插入社媒卡片",
                icon: <Share2 className="size-4" />,
                onClick: () => onOpenInsert("social"),
              },
            ]
          : []),
        {
          label: "上传文件（传统）",
          icon: <Upload className="size-4" />,
          onClick: () => nav(`${base}upload`),
        },
        {
          label: "Unicode 表情",
          icon: <Smile className="size-4" />,
          onClick: () => nav(`${base}emoji`),
        },
      ]}
    />
  );
};
