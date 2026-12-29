"use client";

import { Plus, Smile, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { IconButton } from "@astryxdesign/core/IconButton";
import { EmojiPanel } from "../EmojiPanel";
import { UploadPanel } from "./UploadPanel";
import { withModal } from "./withModal";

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

export const AddAction = ({ base = "./" }: { base?: string }) => {
  const nav = useNavigate();

  return (
    <DropdownMenu
      alignment="end"
      menuWidth={180}
      renderTrigger={(triggerProps) => (
        <IconButton
          {...triggerProps}
          size="sm"
          variant="secondary"
          label="插入内容"
          tooltip="插入文件或表情"
          icon={<Plus className="size-4" />}
        />
      )}
      items={[
        {
          label: "上传文件",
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
