"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Table, pixel } from "@astryxdesign/core/Table";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";

import ActivityCard from "@/components/ActivityCard";
import { CoverImage } from "@/components/CoverImage";
import { getActivityCardsFromSettingValue } from "@/lib/isomorphic/getActivityCards";
import { ActivityCardEntity } from "./activityCardContext";
import { simpleHash } from "./simpleHash";

interface ActivityCardFormProps {
  settings: {
    key: string;
    value: any;
  }[];
}

type ActivityCardRow = ActivityCardEntity & Record<string, unknown>;

function createEmptyCard(): ActivityCardEntity {
  return {
    id: "",
    postId: 0,
    title: "",
    description: "",
    actionName: "开始探索",
    imgUrl: "",
    info: "",
    href: "",
    postIds: [],
    displayMode: "carousel",
  };
}

function parsePostIdsInput(raw: string): number[] {
  const seen = new Set<number>();
  const result: number[] = [];
  for (const part of raw.split(/[,，\s]+/)) {
    const id = parseInt(part.trim(), 10);
    if (Number.isFinite(id) && id > 0 && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

function normalizeInitialCards(
  settings: ActivityCardFormProps["settings"]
): ActivityCardEntity[] {
  const sValue =
    (settings.find((e) => e.key === "activity_cards")?.value as string) || "";
  return getActivityCardsFromSettingValue(sValue).map((e) => ({
    ...e,
    id: e.id || simpleHash(`${e.postId}-${e.title}`),
    imgUrl: e.imgUrl || "",
    info: e.info || "",
    actionName: e.actionName || "开始探索",
    postIds: Array.isArray(e.postIds)
      ? e.postIds.map((n: any) => Number(n)).filter((n: number) => Number.isFinite(n) && n > 0)
      : [],
    displayMode: e.displayMode === "list" ? "list" : "carousel",
  }));
}

export function ActivityCardForm({ settings }: ActivityCardFormProps) {
  const initialCards = useMemo(
    () => normalizeInitialCards(settings),
    [settings]
  );

  const [items, setItems] = useState<ActivityCardEntity[]>(initialCards);
  const [isDirty, setIsDirty] = useState(false);

  const [editingItem, setEditingItem] = useState<ActivityCardEntity | null>(
    null
  );
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<ActivityCardEntity | null>(
    null
  );
  const [deletingItem, setDeletingItem] = useState<ActivityCardEntity | null>(
    null
  );

  useEffect(() => {
    setItems(initialCards);
    setIsDirty(false);
  }, [initialCards]);

  const openCreate = () => {
    setEditingItem(createEmptyCard());
    setIsEditorOpen(true);
  };

  const openEdit = (item: ActivityCardEntity) => {
    setEditingItem({ ...item });
    setIsEditorOpen(true);
  };

  const handleSaveItem = (saved: ActivityCardEntity) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => String(item.id) === String(saved.id));
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
    setIsDirty(true);
    setIsEditorOpen(false);
    setEditingItem(null);
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setIsDirty(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    setItems((prev) =>
      prev.filter((item) => String(item.id) !== String(deletingItem.id))
    );
    setIsDirty(true);
    setDeletingItem(null);
  };

  const columns = [
    {
      key: "cover",
      header: "封面",
      width: pixel(96),
      renderCell: (row: ActivityCardEntity) => (
        <Card padding={0} width={72} variant="muted">
          <AspectRatio ratio={16 / 9} fit="cover">
            <CoverImage
              src={row.imgUrl || undefined}
              fallbackSrc={`/img/covers/cover-${(Math.abs(Number(row.postId) || 1) % 6) + 1}.svg`}
              alt={row.title || "卡片封面"}
              width={144}
              height={81}
            />
          </AspectRatio>
        </Card>
      ),
    },
    {
      key: "title",
      header: "标题 / 描述",
      renderCell: (row: ActivityCardEntity) => (
        <VStack gap={0.5} className="min-w-0">
          <Text
            type="body"
            weight="medium"
            display="block"
            maxLines={1}
            className="w-full min-w-0 truncate"
          >
            {row.title || "未命名卡片"}
          </Text>
          {row.description ? (
            <Text
              type="supporting"
              color="secondary"
              display="block"
              maxLines={1}
              className="w-full min-w-0 truncate"
            >
              {row.description}
            </Text>
          ) : null}
        </VStack>
      ),
    },
    {
      key: "postId",
      header: "文章 ID",
      width: pixel(88),
      renderCell: (row: ActivityCardEntity) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {row.postId ? `#${row.postId}` : "-"}
        </Text>
      ),
    },
    {
      key: "actionName",
      header: "展示模式",
      width: pixel(136),
      renderCell: (row: ActivityCardEntity) => {
        const count = Array.isArray(row.postIds) ? row.postIds.length : 0;
        if (count > 0) {
          return (
            <Badge
              variant="info"
              label={`${row.displayMode === "list" ? "平铺" : "轮播"} · ${count} 篇`}
            />
          );
        }
        return <Badge variant="neutral" label={row.actionName || "单卡"} />;
      },
    },
    {
      key: "href",
      header: "链接",
      width: pixel(160),
      renderCell: (row: ActivityCardEntity) => (
        <Text
          type="code"
          color="secondary"
          display="block"
          maxLines={1}
          className="w-full min-w-0 truncate"
        >
          {row.href || "-"}
        </Text>
      ),
    },
    {
      key: "actions",
      header: "操作",
      width: pixel(216),
      renderCell: (row: ActivityCardEntity) => {
        const index = items.findIndex((item) => String(item.id) === String(row.id));
        return (
          <HStack gap={1} vAlign="center">
            <IconButton
              size="sm"
              variant="ghost"
              label="上移"
              tooltip="上移"
              isDisabled={index <= 0}
              icon={<ArrowUp className="size-3.5" />}
              onClick={() => handleMove(index, -1)}
            />
            <IconButton
              size="sm"
              variant="ghost"
              label="下移"
              tooltip="下移"
              isDisabled={index < 0 || index >= items.length - 1}
              icon={<ArrowDown className="size-3.5" />}
              onClick={() => handleMove(index, 1)}
            />
            <IconButton
              size="sm"
              variant="ghost"
              label="预览卡片"
              tooltip="预览"
              icon={<Eye className="size-3.5" />}
              onClick={() => setPreviewItem(row)}
            />
            <IconButton
              size="sm"
              variant="ghost"
              label="编辑卡片"
              tooltip="编辑"
              icon={<Pencil className="size-3.5" />}
              onClick={() => openEdit(row)}
            />
            <IconButton
              size="sm"
              variant="ghost"
              label="删除卡片"
              tooltip="删除"
              icon={<Trash2 className="size-3.5" />}
              onClick={() => setDeletingItem(row)}
            />
          </HStack>
        );
      },
    },
  ];

  return (
    <VStack gap={4} width="100%">
      {/* Toolbar */}
      <HStack justify="between" vAlign="center" wrap="wrap" gap={3} width="100%">
        <HStack gap={2} vAlign="center">
          <Text type="supporting" color="secondary" hasTabularNumbers>
            共 {items.length} 张卡片
          </Text>
          {isDirty ? (
            <Badge variant="warning" label="有未保存更改" />
          ) : null}
        </HStack>
        <Button
          size="sm"
          variant="secondary"
          label="新增卡片"
          icon={<Plus className="size-4" />}
          onClick={openCreate}
        />
      </HStack>

      {/* Astryx Table */}
      <Table
        data={items as ActivityCardRow[]}
        columns={columns as any}
        idKey="id"
        density="balanced"
        dividers="rows"
        hasHover
        emptyState={
          <EmptyState
            isCompact
            title="暂无常青圃卡片"
            description="点击右上角「新增卡片」添加首页展示的项目或工具卡片。"
          />
        }
      />

      {/* Submit form (100% compatible with /api/settings) */}
      <form
        action="/api/settings"
        method="POST"
        className="w-full"
        onSubmit={() => setIsDirty(false)}
      >
        <input type="hidden" name="key" value="activity_cards" />
        {items.map((v) => (
          <textarea
            key={String(v.id)}
            className="hidden"
            name="value"
            readOnly
            value={JSON.stringify(v)}
          />
        ))}
        <HStack justify="between" vAlign="center" wrap="wrap" gap={3} width="100%">
          <Text type="supporting" color="secondary">
            表格中的增删改与排序需点击「提交」后才会写入数据库并生效。
          </Text>
          <Button type="submit" variant="primary" label="提交" />
        </HStack>
      </form>

      {/* Create / Edit Dialog */}
      <Dialog
        isOpen={isEditorOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsEditorOpen(false);
            setEditingItem(null);
          }
        }}
        purpose="form"
        width={680}
        maxHeight="85dvh"
        padding={5}
      >
        <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
          <DialogHeader
            title={editingItem?.id ? "编辑常青圃卡片" : "新增常青圃卡片"}
            subtitle="输入文章 ID 后可一键拉取标题、摘要、封面与链接"
            hasDivider
            onOpenChange={(open) => {
              if (!open) {
                setIsEditorOpen(false);
                setEditingItem(null);
              }
            }}
          />
          {editingItem && (
            <VStack isScrollable width="100%" className="min-h-0 flex-1 pr-1">
              <ActivityCardEditorForm
                initial={editingItem}
                onSave={handleSaveItem}
                onCancel={() => {
                  setIsEditorOpen(false);
                  setEditingItem(null);
                }}
              />
            </VStack>
          )}
        </VStack>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog
        isOpen={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
        width={480}
        padding={5}
      >
        <VStack gap={4} width="100%">
          <DialogHeader
            title={previewItem?.title || "卡片预览"}
            hasDivider
            onOpenChange={(open) => {
              if (!open) setPreviewItem(null);
            }}
          />
          {previewItem && <ActivityCard {...previewItem} />}
        </VStack>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
        purpose="required"
        width={420}
        padding={5}
      >
        <VStack gap={4} width="100%">
          <DialogHeader
            title="确认移除卡片"
            subtitle={deletingItem?.title || undefined}
            hasDivider
            onOpenChange={(open) => {
              if (!open) setDeletingItem(null);
            }}
          />
          <Text color="secondary" as="p">
            将从当前配置列表中移除此卡片（点击页面底部「提交」后正式生效）。
          </Text>
          <HStack justify="end" gap={2} width="100%">
            <Button
              variant="secondary"
              label="取消"
              onClick={() => setDeletingItem(null)}
            />
            <Button
              variant="destructive"
              label="移除"
              onClick={handleConfirmDelete}
            />
          </HStack>
        </VStack>
      </Dialog>
    </VStack>
  );
}

function ActivityCardEditorForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: ActivityCardEntity;
  onSave: (card: ActivityCardEntity) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<ActivityCardEntity>({ ...initial });
  const [postIdInput, setPostIdInput] = useState(
    initial.postId ? String(initial.postId) : ""
  );
  const [postIdsInput, setPostIdsInput] = useState(
    Array.isArray(initial.postIds) && initial.postIds.length > 0
      ? initial.postIds.join(", ")
      : ""
  );
  const [displayMode, setDisplayMode] = useState<"carousel" | "list">(
    initial.displayMode === "list" ? "list" : "carousel"
  );
  const [loadingPost, setLoadingPost] = useState(false);

  const handleFieldChange = (field: keyof ActivityCardEntity, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const loadPostData = useCallback(async () => {
    const parsedId = parseInt(postIdInput, 10);
    if (!parsedId || Number.isNaN(parsedId)) {
      toast.error("请输入有效的文章 ID");
      return;
    }

    setLoadingPost(true);
    try {
      const response = await fetch(`/api/getPost?id=${parsedId}`);
      if (!response.ok) {
        toast.error("加载文章数据失败");
        return;
      }
      const post = await response.json();
      if (!post) {
        toast.error("未找到对应文章");
        return;
      }

      const coverUrl =
        post.cover_image?.src?.large || post.cover_image?.dataURLs?.large || "";

      setFormData((prev) => ({
        ...prev,
        postId: parsedId,
        title: post.title || "",
        description: post.excerpt || "",
        href: post.slug ? `/${post.slug}` : post.id ? `/posts/${post.id}` : "",
        imgUrl: coverUrl,
      }));
      toast.success("已加载文章数据");
    } catch {
      toast.error("加载文章数据失败");
    } finally {
      setLoadingPost(false);
    }
  }, [postIdInput]);

  const handleSubmit = () => {
    const parsedPostId = parseInt(postIdInput, 10) || 0;
    const title = formData.title.trim();
    if (!title) {
      toast.error("请填写卡片标题");
      return;
    }

    const parsedPostIds = parsePostIdsInput(postIdsInput);

    onSave({
      ...formData,
      title,
      postId: parsedPostId,
      postIds: parsedPostIds,
      displayMode,
      actionName: formData.actionName?.trim() || "开始探索",
      id: initial.id || simpleHash(`${parsedPostId}-${title}-${Date.now()}`),
    });
  };

  return (
    <VStack gap={4} width="100%">
      <HStack gap={2} vAlign="end" width="100%">
        <TextInput
          type="text"
          inputMode="numeric"
          label="文章 ID"
          placeholder="例如：127"
          value={postIdInput}
          onChange={(val) => {
            setPostIdInput(val);
            setFormData((prev) => ({
              ...prev,
              postId: parseInt(val, 10) || 0,
            }));
          }}
          width="100%"
        />
        <Button
          size="md"
          variant="secondary"
          label="加载文章数据"
          isLoading={loadingPost}
          isDisabled={loadingPost}
          onClick={loadPostData}
        />
      </HStack>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
        <TextInput
          label="标题"
          isRequired
          placeholder="卡片标题"
          value={formData.title || ""}
          onChange={(val) => handleFieldChange("title", val)}
          width="100%"
        />
        <TextInput
          label="按钮文字"
          placeholder="开始探索"
          value={formData.actionName || ""}
          onChange={(val) => handleFieldChange("actionName", val)}
          width="100%"
        />
      </div>

      <TextArea
        label="描述"
        rows={2}
        placeholder="简短描述卡片内容"
        value={formData.description || ""}
        onChange={(val) => handleFieldChange("description", val)}
        width="100%"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
        <TextInput
          label="图片 URL（可选）"
          placeholder="https://... 或 /img/..."
          value={formData.imgUrl || ""}
          onChange={(val) => handleFieldChange("imgUrl", val)}
          width="100%"
        />
        <TextInput
          label="链接地址（可选）"
          placeholder="/posts/127 或 /apps"
          value={formData.href || ""}
          onChange={(val) => handleFieldChange("href", val)}
          width="100%"
        />
      </div>

      <TextInput
        label="额外信息（可选）"
        placeholder="可选备注"
        value={formData.info || ""}
        onChange={(val) => handleFieldChange("info", val)}
        width="100%"
      />

      <Divider />

      <VStack gap={3} width="100%">
        <Text type="label" color="secondary">
          容器文章设置（可选）
        </Text>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
          <TextInput
            label="包含的文章 ID（逗号分隔）"
            placeholder="例如：12, 34, 56"
            value={postIdsInput}
            onChange={(val) => setPostIdsInput(val)}
            description={
              parsePostIdsInput(postIdsInput).length > 0
                ? `已指定 ${parsePostIdsInput(postIdsInput).length} 篇文章，将作为容器展示`
                : "留空时按单张卡片展示"
            }
            width="100%"
          />
          <Selector
            label="展示方式"
            width="100%"
            value={displayMode}
            onChange={(val) =>
              setDisplayMode(val === "list" ? "list" : "carousel")
            }
            options={[
              { value: "carousel", label: "轮播卡片" },
              { value: "list", label: "标题平铺" },
            ]}
          />
        </div>
      </VStack>

      <Divider />

      <VStack gap={2} width="100%">
        <Text type="supporting" color="secondary">
          实时预览
        </Text>
        <ActivityCard
          title={formData.title || "卡片标题"}
          description={formData.description || "卡片描述预览"}
          imgUrl={formData.imgUrl || ""}
          href={formData.href || "#"}
          actionName={formData.actionName || "开始探索"}
        />
      </VStack>

      <HStack justify="end" gap={2} width="100%">
        <Button variant="secondary" label="取消" onClick={onCancel} />
        <Button variant="primary" label="确定" onClick={handleSubmit} />
      </HStack>
    </VStack>
  );
}
