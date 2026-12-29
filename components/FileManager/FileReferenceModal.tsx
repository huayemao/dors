"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Edit,
  ExternalLink,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Spinner } from "@astryxdesign/core/Spinner";
import { EmptyState } from "@astryxdesign/core/EmptyState";

import { FileItem, ReferenceData } from "./types";
import { copyTextToClipboard, getDateStr, humanFileSize } from "@/lib/utils";

interface Props {
  file: FileItem | null;
  open: boolean;
  onClose: () => void;
}

export function FileReferenceModal({ file, open, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReferenceData | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !file) {
      setData(null);
      return;
    }

    setLoading(true);
    fetch(`/api/files/${file.id}/references`)
      .then((res) => res.json())
      .then((res) => {
        if (res.error) {
          toast.error(res.error);
        } else {
          setData(res);
        }
      })
      .catch(() => {
        toast.error("加载引用信息失败");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [open, file]);

  const handleCopy = (text: string, key: string) => {
    copyTextToClipboard(text).then(() => {
      setCopiedKey(key);
      toast.success("已复制到剪贴板");
      setTimeout(() => setCopiedKey(null), 2000);
    });
  };

  if (!file) return null;

  const isImage = file.mimeType.startsWith("image/");
  const mdImg = `![${file.displayName}](/api/files/${file.name})`;
  const mdLink = `[${file.displayName}](/api/files/${file.name})`;

  return (
    <Dialog
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      width={720}
      maxHeight="85dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title="文件引用分析"
          subtitle={file.displayName}
          hasDivider
          onOpenChange={(isOpen) => {
            if (!isOpen) onClose();
          }}
        />

        <VStack isScrollable gap={4} width="100%" className="min-h-0 flex-1 pr-1">
          <Card variant="muted" padding={4}>
            <HStack gap={4} vAlign="center" wrap="wrap" justify="between" width="100%">
              <HStack gap={3} vAlign="center" className="min-w-0 flex-1">
                <div className="size-16 rounded-[var(--radius-element,8px)] overflow-hidden border border-[var(--color-border)] bg-[var(--color-background-surface)] flex items-center justify-center shrink-0">
                  {isImage ? (
                    <a
                      href={`/api/files/${encodeURIComponent(file.name)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="size-full block"
                    >
                      <img
                        src={`/api/files/${encodeURIComponent(file.name)}?thumbnail=true`}
                        alt={file.displayName}
                        className="size-full object-cover"
                      />
                    </a>
                  ) : (
                    <FileText className="size-7 text-[var(--color-text-secondary)]" />
                  )}
                </div>

                <VStack gap={1} className="min-w-0 flex-1">
                  <Text
                    type="body"
                    weight="semibold"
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
                  <HStack gap={1.5} wrap="wrap">
                    <Badge
                      variant="neutral"
                      label={file.size ? humanFileSize(file.size) : "未知大小"}
                    />
                    <Badge variant="neutral" label={file.mimeType} />
                    {file.group ? (
                      <Badge variant="info" label={file.group.name} />
                    ) : null}
                  </HStack>
                </VStack>
              </HStack>

              <VStack gap={1.5} className="shrink-0">
                {isImage && (
                  <Button
                    size="sm"
                    variant="secondary"
                    label="复制图片 MD"
                    icon={
                      copiedKey === "mdImg" ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Copy className="size-3.5" />
                      )
                    }
                    onClick={() => handleCopy(mdImg, "mdImg")}
                  />
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  label="复制链接 MD"
                  icon={
                    copiedKey === "mdLink" ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )
                  }
                  onClick={() => handleCopy(mdLink, "mdLink")}
                />
              </VStack>
            </HStack>
          </Card>

          <VStack gap={3} width="100%">
            <HStack gap={2} vAlign="center">
              <Text type="label">被引用文章</Text>
              {data ? (
                <Badge variant="info" label={`${data.totalReferences} 篇`} />
              ) : null}
            </HStack>

            {loading ? (
              <VStack gap={2} padding={6} hAlign="center" width="100%">
                <Spinner size="lg" shade="subtle" label="正在检索全站文章引用记录…" />
              </VStack>
            ) : !data || data.posts.length === 0 ? (
              <EmptyState
                isCompact
                title="暂未在任何文章中被引用"
                description="该文件目前未通过 Markdown 图片或链接形式被文章收录，可放心替换、移动或删除。"
              />
            ) : (
              <VStack gap={3} width="100%">
                {data.posts.map((post) => (
                  <Card key={post.id} padding={4} className="w-full">
                    <VStack gap={3} width="100%">
                      <HStack
                        justify="between"
                        vAlign="start"
                        wrap="wrap"
                        gap={2}
                        width="100%"
                      >
                        <VStack gap={1} className="min-w-0 flex-1">
                          <HStack gap={2} vAlign="center" wrap="wrap">
                            <Text type="code" color="secondary">
                              #{post.id}
                            </Text>
                            <Text type="body" weight="semibold">
                              {post.title}
                            </Text>
                            {post.isCover ? (
                              <Badge variant="warning" label="文章封面" />
                            ) : null}
                            <Badge
                              variant={post.published_at ? "success" : "neutral"}
                              label={post.published_at ? "已发布" : "草稿"}
                            />
                          </HStack>
                          <Text type="supporting" color="secondary" hasTabularNumbers>
                            更新于{" "}
                            {post.updated_at
                              ? getDateStr(new Date(post.updated_at))
                              : "未知"}
                          </Text>
                        </VStack>

                        <HStack gap={1.5} vAlign="center">
                          <Button
                            size="sm"
                            variant="secondary"
                            label="编辑"
                            icon={<Edit className="size-3.5" />}
                            href={`/admin/posts/${post.id}`}
                            target="_blank"
                            rel="noreferrer"
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            label="查看"
                            endContent={<ExternalLink className="size-3.5" />}
                            href={post.slug ? `/${post.slug}` : `/posts/${post.id}`}
                            target="_blank"
                            rel="noreferrer"
                          />
                        </HStack>
                      </HStack>

                      {post.snippets && post.snippets.length > 0 && (
                        <VStack gap={1} width="100%">
                          {post.snippets.map((snip, idx) => (
                            <div
                              key={idx}
                              className="p-2 rounded-[var(--radius-element,6px)] bg-[var(--color-background-muted)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-text-secondary)] break-all select-all"
                            >
                              {snip}
                            </div>
                          ))}
                        </VStack>
                      )}
                    </VStack>
                  </Card>
                ))}
              </VStack>
            )}
          </VStack>
        </VStack>
      </VStack>
    </Dialog>
  );
}
