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
  FolderInput,
  MoreVertical,
  Square,
  Trash2,
  Upload,
  ZoomIn,
} from "lucide-react";
import toast from "react-hot-toast";
import { Table, pixel } from "@astryxdesign/core/Table";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { EmptyState } from "@astryxdesign/core/EmptyState";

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

type FileRow = FileItem & Record<string, unknown>;

export function FileListView({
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

  const columns = [
    {
      key: "select",
      header: "",
      width: pixel(48),
      renderCell: (file: FileRow) => {
        const isSelected = selectedIds.includes(file.id);
        return (
          <IconButton
            size="sm"
            variant="ghost"
            label={isSelected ? "取消选择" : "选择"}
            icon={
              isSelected ? (
                <CheckSquare className="size-4" />
              ) : (
                <Square className="size-4" />
              )
            }
            onClick={() => onToggleSelect(file.id)}
          />
        );
      },
    },
    {
      key: "preview",
      header: "预览",
      width: pixel(68),
      renderCell: (file: FileRow) => {
        const isImage = file.mimeType.startsWith("image/");
        const rawFilePath = `/api/files/${encodeURIComponent(file.name)}`;

        if (isImage) {
          return (
            <button
              type="button"
              onClick={() => onPreviewImage(file)}
              className="size-10 rounded-[var(--radius-element,6px)] overflow-hidden border border-[var(--color-border)] bg-[var(--color-background-muted)] flex items-center justify-center"
              title="点击查看原图"
            >
              <img
                src={`${rawFilePath}?thumbnail=true`}
                alt={file.displayName}
                loading="lazy"
                className="size-full object-cover"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src.includes("thumbnail=true")) {
                    img.src = rawFilePath;
                  }
                }}
              />
            </button>
          );
        }

        return (
          <a
            href={rawFilePath}
            target="_blank"
            rel="noopener noreferrer"
            className="size-10 rounded-[var(--radius-element,6px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] flex items-center justify-center"
            title="在新标签页打开文件"
          >
            <FileGlyph className="size-4 text-[var(--color-text-secondary)]" />
          </a>
        );
      },
    },
    {
      key: "displayName",
      header: "文件名",
      renderCell: (file: FileRow) => (
        <VStack gap={0.5} className="min-w-0 max-w-md">
          <Text
            type="body"
            weight="medium"
            display="block"
            maxLines={1}
            className="w-full min-w-0 truncate"
          >
            {file.displayName}
          </Text>
          <Text
            type="code"
            color="secondary"
            display="block"
            maxLines={1}
            className="w-full min-w-0 truncate"
          >
            {file.name}
          </Text>
        </VStack>
      ),
    },
    {
      key: "group",
      header: "所属分组",
      width: pixel(120),
      renderCell: (file: FileRow) =>
        file.group ? (
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold text-white truncate max-w-[100px]"
            style={{ backgroundColor: file.group.color || "#64748b" }}
          >
            {file.group.name}
          </span>
        ) : (
          <Text type="supporting" color="secondary">
            未分组
          </Text>
        ),
    },
    {
      key: "size",
      header: "大小",
      width: pixel(96),
      renderCell: (file: FileRow) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {file.size ? humanFileSize(file.size) : "-"}
        </Text>
      ),
    },
    {
      key: "references",
      header: "引用",
      width: pixel(104),
      renderCell: (file: FileRow) => (
        <Button
          size="sm"
          variant="ghost"
          label="查看引用"
          icon={<BookOpen className="size-3.5" />}
          onClick={() => onOpenReference(file)}
        />
      ),
    },
    {
      key: "createdAt",
      header: "上传时间",
      width: pixel(116),
      renderCell: (file: FileRow) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {file.createdAt ? getDateStr(new Date(file.createdAt)) : "-"}
        </Text>
      ),
    },
    {
      key: "actions",
      header: "操作",
      width: pixel(124),
      renderCell: (file: FileRow) => {
        const isImage = file.mimeType.startsWith("image/");
        const rawFilePath = `/api/files/${encodeURIComponent(file.name)}`;

        return (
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
            <DropdownMenu
              alignment="end"
              menuWidth={176}
              renderTrigger={(triggerProps) => (
                <IconButton
                  {...triggerProps}
                  size="sm"
                  variant="ghost"
                  label="更多操作"
                  icon={<MoreVertical className="size-3.5" />}
                />
              )}
              items={[
                {
                  label: "查看文章引用",
                  icon: <BookOpen className="size-4" />,
                  onClick: () => onOpenReference(file),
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
          </HStack>
        );
      },
    },
  ];

  return (
    <Table
      data={files as FileRow[]}
      columns={columns as any}
      idKey="id"
      density="balanced"
      dividers="rows"
      hasHover
      emptyState={
        <EmptyState
          isCompact
          title="暂无匹配文件"
          description="尝试清空搜索条件或切换分组，也可以点击右上角上传新文件。"
        />
      }
    />
  );
}
