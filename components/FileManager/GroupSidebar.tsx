"use client";

import React from "react";
import {
  Edit2,
  Folder,
  FolderPlus,
  Layers,
  Link2Off,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { List, ListItem } from "@astryxdesign/core/List";
import { Divider } from "@astryxdesign/core/Divider";

import { FileGroupItem, GroupSelectType } from "./types";

interface Props {
  groups: FileGroupItem[];
  totalCount: number;
  ungroupedCount: number;
  unreferencedCount: number | null;
  selectedGroupId: GroupSelectType;
  onSelectGroup: (groupId: GroupSelectType) => void;
  onOpenCreateGroup: () => void;
  onOpenEditGroup: (group: FileGroupItem) => void;
  onRefresh: () => void;
}

export function GroupSidebar({
  groups,
  totalCount,
  ungroupedCount,
  unreferencedCount,
  selectedGroupId,
  onSelectGroup,
  onOpenCreateGroup,
  onOpenEditGroup,
  onRefresh,
}: Props) {
  const handleDeleteGroup = async (
    group: FileGroupItem,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (
      !window.confirm(
        `确定要解散分组「${group.name}」吗？\n注意：组内文件不会被删除，将自动转为「未分组」。`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/files/groups/${group.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "删除失败");
      }
      toast.success("分组已解散");
      if (selectedGroupId === group.id) {
        onSelectGroup("all");
      }
      onRefresh();
    } catch (err: any) {
      toast.error(err.message || "删除失败");
    }
  };

  return (
    <VStack gap={3} width="100%">
      <HStack justify="between" vAlign="center" width="100%">
        <HStack gap={2} vAlign="center">
          <Folder className="size-4 text-[var(--color-text-secondary)]" />
          <Text type="label" color="secondary">
            文件分组
          </Text>
        </HStack>
        <IconButton
          size="sm"
          variant="ghost"
          label="新建文件组"
          tooltip="新建文件组"
          icon={<FolderPlus className="size-4" />}
          onClick={onOpenCreateGroup}
        />
      </HStack>

      <List density="compact" edge="padded">
        <ListItem
          label="全部文件"
          isSelected={selectedGroupId === "all" || selectedGroupId === null}
          startContent={<Folder className="size-4 text-[var(--color-text-secondary)]" />}
          endContent={
            <Text type="supporting" color="secondary" hasTabularNumbers>
              {totalCount}
            </Text>
          }
          onClick={() => onSelectGroup("all")}
        />
        <ListItem
          label="未分组"
          isSelected={selectedGroupId === "ungrouped"}
          startContent={<Layers className="size-4 text-[var(--color-text-secondary)]" />}
          endContent={
            <Text type="supporting" color="secondary" hasTabularNumbers>
              {ungroupedCount}
            </Text>
          }
          onClick={() => onSelectGroup("ungrouped")}
        />
        <ListItem
          label="未被引用"
          isSelected={selectedGroupId === "unreferenced"}
          startContent={<Link2Off className="size-4 text-amber-500" />}
          endContent={
            <Text type="supporting" color="secondary" hasTabularNumbers>
              {unreferencedCount ?? "…"}
            </Text>
          }
          onClick={() => onSelectGroup("unreferenced")}
        />
      </List>

      <Divider />

      <VStack gap={2} width="100%">
        <Text type="supporting" color="secondary">
          我的分组（{groups.length}）
        </Text>

        {groups.length === 0 ? (
          <VStack gap={2} padding={3} hAlign="center">
            <Text type="supporting" color="secondary">
              暂无自定义分组
            </Text>
          </VStack>
        ) : (
          <VStack isScrollable width="100%" className="max-h-[420px]">
            <List density="compact" edge="padded">
              {groups.map((group) => {
                const isSelected = selectedGroupId === group.id;
                return (
                  <ListItem
                    key={group.id}
                    label={group.name}
                    isSelected={isSelected}
                    onClick={() => onSelectGroup(group.id)}
                    startContent={
                      <span
                        className="inline-block size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: group.color || "#64748b" }}
                      />
                    }
                    endContent={
                      <HStack gap={0.5} vAlign="center">
                        <Text
                          type="supporting"
                          color="secondary"
                          hasTabularNumbers
                          className="mr-1"
                        >
                          {group.count}
                        </Text>
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="重命名分组"
                          icon={<Edit2 className="size-3.5" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenEditGroup(group);
                          }}
                        />
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="解散分组"
                          icon={<Trash2 className="size-3.5" />}
                          onClick={(e) => handleDeleteGroup(group, e)}
                        />
                      </HStack>
                    }
                  />
                );
              })}
            </List>
          </VStack>
        )}
      </VStack>

      <Button
        variant="secondary"
        size="sm"
        width="100%"
        label="新建分组"
        icon={<FolderPlus className="size-4" />}
        onClick={onOpenCreateGroup}
      />
    </VStack>
  );
}
