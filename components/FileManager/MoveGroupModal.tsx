"use client";

import React, { useEffect, useState } from "react";
import { Check, Layers } from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { List, ListItem } from "@astryxdesign/core/List";
import { FileGroupItem } from "./types";

interface Props {
  open: boolean;
  onClose: () => void;
  fileIds: number[];
  groups: FileGroupItem[];
  currentGroupId?: number | null;
  onSuccess: () => void;
}

export function MoveGroupModal({
  open,
  onClose,
  fileIds,
  groups,
  currentGroupId,
  onSuccess,
}: Props) {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(
    currentGroupId ?? null
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedGroupId(currentGroupId ?? null);
    }
  }, [open, currentGroupId]);

  const handleSubmit = async () => {
    if (fileIds.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/files/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move",
          fileIds,
          groupId: selectedGroupId,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "移动分组失败");
      }

      toast.success(
        selectedGroupId
          ? `已移动 ${fileIds.length} 个文件到指定分组`
          : `已将 ${fileIds.length} 个文件移出分组`
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "操作失败");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !submitting) onClose();
      }}
      purpose="form"
      width={460}
      maxHeight="75dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title={`移动到分组（${fileIds.length} 项）`}
          subtitle="选择目标文件组以便分类查看与检索"
          hasDivider
          onOpenChange={(isOpen) => {
            if (!isOpen && !submitting) onClose();
          }}
        />

        <VStack isScrollable width="100%" className="min-h-0 flex-1 pr-1">
          <List density="balanced" hasDividers edge="padded">
            <ListItem
              label="未分组（移出当前组）"
              isSelected={selectedGroupId === null}
              startContent={
                <Layers className="size-4 text-[var(--color-text-secondary)]" />
              }
              endContent={
                selectedGroupId === null ? (
                  <Check className="size-4 text-[var(--color-text-primary)]" />
                ) : undefined
              }
              onClick={() => setSelectedGroupId(null)}
            />
            {groups.map((group) => {
              const isSelected = selectedGroupId === group.id;
              return (
                <ListItem
                  key={group.id}
                  label={group.name}
                  description={`${group.count} 个文件`}
                  isSelected={isSelected}
                  startContent={
                    <span
                      className="inline-block size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: group.color || "#64748b" }}
                    />
                  }
                  endContent={
                    isSelected ? (
                      <Check className="size-4 text-[var(--color-text-primary)]" />
                    ) : undefined
                  }
                  onClick={() => setSelectedGroupId(group.id)}
                />
              );
            })}
          </List>
        </VStack>

        <HStack justify="end" gap={2} width="100%">
          <Button
            variant="secondary"
            label="取消"
            isDisabled={submitting}
            onClick={onClose}
          />
          <Button
            variant="primary"
            label="确认移动"
            isLoading={submitting}
            isDisabled={submitting}
            onClick={handleSubmit}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
