"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Check,
  CheckSquare,
  Copy,
  Edit,
  ExternalLink,
  File as FileGlyph,
  FileText,
  FolderInput,
  Image as ImageGlyph,
  MoreVertical,
  Music,
  Square,
  Trash2,
  Upload,
  Video,
  ZoomIn,
} from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Divider } from "@astryxdesign/core/Divider";

import { FileItem } from "./types";
import { SITE_META } from "@/constants";
import { copyTextToClipboard, getDateStr, humanFileSize } from "@/lib/utils";

interface Props {
  files: FileItem[];
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onPreviewImage: (file: FileItem) => void;
  onOpenReference: (file: FileItem) => void;
  onOpenEditName: (file: FileItem) => void;
  onOpenReupload: (file: FileItem) => void;
  onOpenMoveGroup: (file: FileItem) => void;
  onDeleteFile: (file: FileItem) => void;
}

export function FileGridView({
  files,
  selectedIds,
  onToggleSelect,
  onPreviewImage,
  onOpenReference,
  onOpenEditName,
  onOpenReupload,
  onOpenMoveGroup,
  onDeleteFile,
}: Props) {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopyMarkdown = (file: FileItem) => {
    const isImage = file.mimeType.startsWith("image/");
    const md = isImage
      ? `![${file.displayName}](/api/files/${file.name})`
      : `[${file.displayName}](/api/files/${file.name})`;
    copyTextToClipboard(md).then(() => {
      setCopiedId(file.id);
      toast.success("已复制 Markdown 代码");
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleCopyUrl = (file: FileItem) => {
    const url = `${SITE_META.url}/api/files/${file.name}`;
    copyTextToClipboard(url).then(() => {
      toast.success("已复制文件直链");
    });
  };

  if (files.length === 0) {
    return (
      <EmptyState
        isCompact
        icon={<ImageGlyph className="size-8" />}
        title="暂无匹配文件"
        description="尝试清空搜索条件或切换分组，也可以点击右上角上传新文件。"
      />
    );
  }

  return (
    <Grid
      columns={{ minWidth: 190, max: 5, repeat: "fill" }}
      gap={3}
      align="stretch"
    >
      {files.map((file) => {
        const isSelected = selectedIds.includes(file.id);
        const isImage = file.mimeType.startsWith("image/");
        const isVideo = file.mimeType.startsWith("video/");
        const isAudio = file.mimeType.startsWith("audio/");
        const isDoc = [
          "application/pdf",
          "text/plain",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ].includes(file.mimeType);

        const uploadDate = file.createdAt
          ? getDateStr(new Date(file.createdAt))
          : "未知时间";
        const rawFilePath = `/api/files/${encodeURIComponent(file.name)}`;

        return (
          <Card
            key={file.id}
            padding={0}
            className={`group relative overflow-hidden cursor-pointer transition-shadow hover:shadow-md ${
              isSelected ? "ring-2 ring-[var(--color-text-primary)]" : ""
            }`}
          >
            <VStack gap={0} height="100%" justify="between" width="100%">
              <div
                onClick={() => onToggleSelect(file.id)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (isImage) {
                    onPreviewImage(file);
                  } else {
                    window.open(rawFilePath, "_blank", "noopener,noreferrer");
                  }
                }}
                className="relative w-full"
              >
                {/* Floating Select & More Controls */}
                <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between pointer-events-none">
                  <button
                    type="button"
                    aria-label={isSelected ? "取消选择" : "选择文件"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSelect(file.id);
                    }}
                    className={`pointer-events-auto p-1 rounded-md backdrop-blur-sm transition-opacity ${
                      isSelected
                        ? "bg-black/75 text-white opacity-100"
                        : "bg-black/45 text-white opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="size-3.5" />
                    ) : (
                      <Square className="size-3.5" />
                    )}
                  </button>

                  <div
                    className="pointer-events-auto opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DropdownMenu
                      alignment="end"
                      menuWidth={176}
                      renderTrigger={(triggerProps) => (
                        <IconButton
                          {...triggerProps}
                          size="sm"
                          variant="secondary"
                          label="更多操作"
                          icon={<MoreVertical className="size-3.5" />}
                        />
                      )}
                      items={[
                        isImage
                          ? {
                              label: "查看原图",
                              icon: <ZoomIn className="size-4" />,
                              onClick: () => onPreviewImage(file),
                            }
                          : {
                              label: "新标签页打开",
                              icon: <ExternalLink className="size-4" />,
                              onClick: () =>
                                window.open(
                                  rawFilePath,
                                  "_blank",
                                  "noopener,noreferrer"
                                ),
                            },
                        {
                          label: "查看文章引用",
                          icon: <BookOpen className="size-4" />,
                          onClick: () => onOpenReference(file),
                        },
                        {
                          label: "复制 Markdown",
                          icon: <Copy className="size-4" />,
                          onClick: () => handleCopyMarkdown(file),
                        },
                        {
                          label: "复制文件直链",
                          icon: <ExternalLink className="size-4" />,
                          onClick: () => handleCopyUrl(file),
                        },
                        {
                          label: "修改所属分组",
                          icon: <FolderInput className="size-4" />,
                          onClick: () => onOpenMoveGroup(file),
                        },
                        {
                          label: "重命名显示名",
                          icon: <Edit className="size-4" />,
                          onClick: () => onOpenEditName(file),
                        },
                        {
                          label: "重新上传替换",
                          icon: <Upload className="size-4" />,
                          onClick: () => onOpenReupload(file),
                        },
                        {
                          label: "删除文件",
                          variant: "destructive",
                          icon: <Trash2 className="size-4" />,
                          onClick: () => onDeleteFile(file),
                        },
                      ]}
                    />
                  </div>
                </div>

                {/* Preview Box */}
                <AspectRatio ratio={4 / 3} fit="cover">
                  <div className="relative h-full w-full bg-[var(--color-background-muted)] flex items-center justify-center overflow-hidden">
                    {isImage ? (
                      <img
                        src={`${rawFilePath}?thumbnail=true`}
                        alt={file.displayName}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.src.includes("thumbnail=true")) {
                            img.src = rawFilePath;
                          } else {
                            img.style.display = "none";
                          }
                        }}
                      />
                    ) : isVideo ? (
                      <VStack gap={1} hAlign="center">
                        <Video className="size-8 text-[var(--color-text-secondary)]" />
                        <Badge variant="neutral" label="VIDEO" />
                      </VStack>
                    ) : isAudio ? (
                      <VStack gap={1} hAlign="center">
                        <Music className="size-8 text-[var(--color-text-secondary)]" />
                        <Badge variant="neutral" label="AUDIO" />
                      </VStack>
                    ) : isDoc ? (
                      <VStack gap={1} hAlign="center">
                        <FileText className="size-8 text-[var(--color-text-secondary)]" />
                        <Badge variant="neutral" label="DOC" />
                      </VStack>
                    ) : (
                      <VStack gap={1} hAlign="center">
                        <FileGlyph className="size-8 text-[var(--color-text-secondary)]" />
                        <Badge variant="neutral" label="FILE" />
                      </VStack>
                    )}

                    {file.group && (
                      <div className="absolute bottom-2 left-2 z-10">
                        <span
                          className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold text-white shadow-sm"
                          style={{
                            backgroundColor: file.group.color || "#64748b",
                          }}
                        >
                          {file.group.name}
                        </span>
                      </div>
                    )}
                  </div>
                </AspectRatio>
              </div>

              {/* Meta & Quick Actions */}
              <VStack gap={2} padding={3} width="100%">
                <VStack
                  gap={0.5}
                  width="100%"
                  className="cursor-pointer"
                  onClick={() => onToggleSelect(file.id)}
                >
                  <Text
                    type="supporting"
                    weight="semibold"
                    display="block"
                    maxLines={1}
                    className="w-full min-w-0 truncate"
                  >
                    {file.displayName}
                  </Text>
                  <HStack justify="between" vAlign="center" width="100%">
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {file.size ? humanFileSize(file.size) : "未知"}
                    </Text>
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {uploadDate}
                    </Text>
                  </HStack>
                </VStack>

                <Divider />

                <HStack justify="between" vAlign="center" gap={1} width="100%">
                  <Button
                    size="sm"
                    variant="ghost"
                    label="引用"
                    icon={<BookOpen className="size-3.5" />}
                    onClick={() => onOpenReference(file)}
                  />
                  <HStack gap={0.5} vAlign="center">
                    {isImage ? (
                      <IconButton
                        size="sm"
                        variant="ghost"
                        label="查看原图"
                        icon={<ZoomIn className="size-3.5" />}
                        onClick={() => onPreviewImage(file)}
                      />
                    ) : (
                      <IconButton
                        size="sm"
                        variant="ghost"
                        label="新标签页打开"
                        href={rawFilePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<ExternalLink className="size-3.5" />}
                      />
                    )}
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label={copiedId === file.id ? "已复制" : "复制 Markdown"}
                      icon={
                        copiedId === file.id ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Copy className="size-3.5" />
                        )
                      }
                      onClick={() => handleCopyMarkdown(file)}
                    />
                  </HStack>
                </HStack>
              </VStack>
            </VStack>
          </Card>
        );
      })}
    </Grid>
  );
}
