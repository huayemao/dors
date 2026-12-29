"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  File as FileGlyph,
  UploadCloud,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Selector } from "@astryxdesign/core/Selector";
import { Card } from "@astryxdesign/core/Card";
import { List, ListItem } from "@astryxdesign/core/List";

import { FileGroupItem } from "./types";
import { copyTextToClipboard, humanFileSize } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  groups: FileGroupItem[];
  defaultGroupId?: number | null;
  onSuccess: () => void;
}

export function UploadModal({
  open,
  onClose,
  groups,
  defaultGroupId,
  onSuccess,
}: Props) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    defaultGroupId ? String(defaultGroupId) : ""
  );
  const [uploadOriginal, setUploadOriginal] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<"idle" | "uploading" | "done">("idle");
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedGroupId(defaultGroupId ? String(defaultGroupId) : "");
    }
  }, [open, defaultGroupId]);

  const handleClose = () => {
    if (stage !== "uploading") {
      onClose();
      setFiles([]);
      setStage("idle");
      setProgress(0);
    }
  };

  const handleFilesSelected = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;
    setFiles((prev) => [...prev, ...Array.from(selectedFiles)]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = useCallback(() => {
    if (files.length === 0) {
      toast.error("请先选择要上传的文件");
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.timeout = 400000;

    xhr.upload.addEventListener("loadstart", () => {
      setStage("uploading");
      setProgress(0);
      toast("开始上传文件...");
    });

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    formData.append("uploadOriginal", uploadOriginal.toString());
    if (selectedGroupId) {
      formData.append("groupId", selectedGroupId);
    }

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setStage("done");
        toast.success(`成功上传 ${files.length} 个文件`);
        copyTextToClipboard(xhr.responseText);
        setTimeout(() => {
          onSuccess();
          onClose();
          setFiles([]);
          setStage("idle");
          setProgress(0);
        }, 1000);
      } else {
        toast.error("上传失败：" + xhr.statusText);
        setStage("idle");
      }
    });

    xhr.addEventListener("error", () => {
      toast.error("网络错误，上传失败");
      setStage("idle");
    });

    xhr.open("POST", "/api/files", true);
    xhr.send(formData);
  }, [files, uploadOriginal, selectedGroupId, onSuccess, onClose]);

  const groupOptions = [
    { value: "", label: "未分组" },
    ...groups.map((g) => ({ value: String(g.id), label: g.name })),
  ];

  return (
    <Dialog
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) handleClose();
      }}
      purpose="form"
      width={600}
      maxHeight="85dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title="上传文件"
          subtitle="支持图片、音频、视频、PDF 及文档多选批量上传"
          hasDivider
          onOpenChange={(isOpen) => {
            if (!isOpen) handleClose();
          }}
        />

        <VStack isScrollable gap={4} width="100%" className="min-h-0 flex-1 pr-1">
          <Card variant="muted" padding={3}>
            <HStack justify="between" vAlign="center" wrap="wrap" gap={3} width="100%">
              <HStack gap={2} vAlign="center">
                <Text type="supporting" color="secondary">
                  归入分组
                </Text>
                <Selector
                  label="归入分组"
                  isLabelHidden
                  size="sm"
                  width={156}
                  options={groupOptions}
                  value={selectedGroupId}
                  onChange={(val) => setSelectedGroupId(val ?? "")}
                />
              </HStack>

              <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={uploadOriginal}
                  onChange={(e) => setUploadOriginal(e.target.checked)}
                />
                <span>上传原始图片（不压缩为 WebP）</span>
              </label>
            </HStack>
          </Card>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            className={`relative border-2 border-dashed rounded-[var(--radius-container,12px)] p-8 text-center transition-colors ${
              isDragOver
                ? "border-[var(--color-text-primary)] bg-[var(--color-background-muted)]"
                : "border-[var(--color-border)] bg-[var(--color-background-surface)]"
            }`}
          >
            <input
              type="file"
              multiple
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={stage === "uploading"}
            />
            <VStack gap={2} hAlign="center" className="pointer-events-none">
              <UploadCloud className="size-8 text-[var(--color-text-secondary)]" />
              <Text type="body" weight="medium">
                点击或将文件拖拽至此处上传
              </Text>
              <Text type="supporting" color="secondary">
                上传完成后自动复制 Markdown 引用代码
              </Text>
            </VStack>
          </div>

          {/* Pending Files List */}
          {files.length > 0 && (
            <VStack gap={2} width="100%">
              <HStack justify="between" vAlign="center" width="100%">
                <Text type="label" color="secondary">
                  待上传文件（{files.length}）
                </Text>
                <Button
                  size="sm"
                  variant="ghost"
                  label="清空列表"
                  isDisabled={stage === "uploading"}
                  onClick={() => setFiles([])}
                />
              </HStack>

              <Card padding={1} className="w-full max-h-48 overflow-y-auto">
                <List density="compact" hasDividers edge="padded">
                  {files.map((file, idx) => (
                    <ListItem
                      key={`${file.name}-${idx}`}
                      label={file.name}
                      description={humanFileSize(file.size)}
                      startContent={
                        <FileGlyph className="size-4 text-[var(--color-text-secondary)]" />
                      }
                      endContent={
                        stage !== "uploading" ? (
                          <IconButton
                            size="sm"
                            variant="ghost"
                            label="移除"
                            icon={<X className="size-3.5" />}
                            onClick={() => removeFile(idx)}
                          />
                        ) : undefined
                      }
                    />
                  ))}
                </List>
              </Card>
            </VStack>
          )}

          {stage === "uploading" && (
            <VStack gap={1.5} width="100%">
              <HStack justify="between" width="100%">
                <Text type="supporting" color="secondary">
                  正在上传…
                </Text>
                <Text type="supporting" hasTabularNumbers>
                  {progress}%
                </Text>
              </HStack>
              <div className="w-full h-2 rounded-full bg-[var(--color-background-muted)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-text-primary)] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </VStack>
          )}

          {stage === "done" && (
            <HStack gap={2} justify="center" vAlign="center" width="100%">
              <CheckCircle2 className="size-4 text-emerald-600" />
              <Text type="supporting">
                上传完成！Markdown 代码已复制到剪贴板
              </Text>
            </HStack>
          )}
        </VStack>

        <HStack justify="end" gap={2} width="100%">
          <Button
            variant="secondary"
            label="取消"
            isDisabled={stage === "uploading"}
            onClick={handleClose}
          />
          <Button
            variant="primary"
            label={
              stage === "uploading"
                ? "上传中…"
                : `开始上传（${files.length}）`
            }
            isLoading={stage === "uploading"}
            isDisabled={files.length === 0 || stage === "uploading"}
            onClick={handleUpload}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
