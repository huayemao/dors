"use client";

import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { FileGroupItem } from "./types";

const PRESET_COLORS = [
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#ef4444",
  "#64748b",
];

interface Props {
  open: boolean;
  onClose: () => void;
  groupToEdit?: FileGroupItem | null;
  onSuccess: () => void;
}

export function GroupManageModal({
  open,
  onClose,
  groupToEdit,
  onSuccess,
}: Props) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (groupToEdit) {
        setName(groupToEdit.name);
        setColor(groupToEdit.color || "#3b82f6");
      } else {
        setName("");
        setColor("#3b82f6");
      }
    }
  }, [open, groupToEdit]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("请输入分组名称");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        groupToEdit
          ? `/api/files/groups/${groupToEdit.id}`
          : "/api/files/groups",
        {
          method: groupToEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed, color }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || (groupToEdit ? "修改失败" : "创建失败"));
      }
      toast.success(groupToEdit ? "分组已更新" : "分组创建成功");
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
      width={420}
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title={groupToEdit ? "重命名分组" : "创建新文件组"}
          hasDivider
          onOpenChange={(isOpen) => {
            if (!isOpen && !submitting) onClose();
          }}
        />

        <form onSubmit={handleSubmit} className="w-full">
          <VStack gap={4} width="100%">
            <TextInput
              label="分组名称"
              isRequired
              hasAutoFocus
              placeholder="例如：文章配图、壁纸、文档资料…"
              value={name}
              onChange={(val) => setName(val)}
              width="100%"
            />

            <VStack gap={2} width="100%">
              <Text type="label">分组标签色</Text>
              <HStack gap={2} wrap="wrap">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`选择颜色 ${c}`}
                    onClick={() => setColor(c)}
                    className="size-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 border border-black/10 dark:border-white/15"
                    style={{ backgroundColor: c }}
                  >
                    {color === c && <Check className="size-4 text-white" />}
                  </button>
                ))}
              </HStack>
            </VStack>

            <HStack justify="end" gap={2} width="100%">
              <Button
                variant="secondary"
                label="取消"
                isDisabled={submitting}
                onClick={onClose}
              />
              <Button
                type="submit"
                variant="primary"
                label={groupToEdit ? "保存修改" : "确认创建"}
                isLoading={submitting}
                isDisabled={submitting}
              />
            </HStack>
          </VStack>
        </form>
      </VStack>
    </Dialog>
  );
}
