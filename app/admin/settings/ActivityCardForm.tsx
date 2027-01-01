"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Copy,
  Eye,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Link2,
  List as ListIcon,
  MoveDiagonal2,
  Plus,
  Quote,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Switch } from "@astryxdesign/core/Switch";
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@astryxdesign/core/ToggleButton";

import { CoverImage } from "@/components/CoverImage";
import { PostPicker } from "@/components/Admin/PostPicker";
import { EvergreenHeroCollage } from "@/app/(home)/EvergreenHeroCollage";
import { getActivityCardsFromSettingValue } from "@/lib/isomorphic/getActivityCards";
import type { ActivityCardData, ActivityCardPostItem } from "@/lib/server/activityCards";
import {
  COL_SPAN_CLASSES,
  EVERGREEN_BLOCK_TYPES,
  EVERGREEN_COL_SPAN_OPTIONS,
  EVERGREEN_LAYOUT_PRESETS,
  EVERGREEN_ROW_SPAN_OPTIONS,
  EVERGREEN_TONE_OPTIONS,
  ROW_SPAN_CLASSES,
  VALID_COL_SPANS,
  VALID_ROW_SPANS,
  getToneClasses,
  normalizeColSpan,
  normalizeRowSpan,
  resolveBlockType,
  resolveGridSpan,
  type EvergreenBlockType,
  type EvergreenColSpan,
  type EvergreenLinkItem,
  type EvergreenOverlayStyle,
  type EvergreenRowSpan,
  type EvergreenTone,
} from "@/lib/isomorphic/evergreen";
import { ActivityCardEntity } from "./activityCardContext";
import { simpleHash } from "./simpleHash";

interface ActivityCardFormProps {
  settings: {
    key: string;
    value: any;
  }[];
}

const BLOCK_ICONS: Record<EvergreenBlockType, React.ReactNode> = {
  "hero-image": <ImageIcon className="size-3.5" />,
  carousel: <Layers className="size-3.5" />,
  "post-list": <ListIcon className="size-3.5" />,
  "split-feature": <LayoutGrid className="size-3.5" />,
  "stat-quote": <Quote className="size-3.5" />,
  "link-grid": <Link2 className="size-3.5" />,
};

function createCardByType(blockType: EvergreenBlockType): ActivityCardEntity {
  const meta =
    EVERGREEN_BLOCK_TYPES.find((b) => b.value === blockType) ||
    EVERGREEN_BLOCK_TYPES[0];
  const uid = simpleHash(`${blockType}-${Date.now()}-${Math.random()}`);

  const base: ActivityCardEntity = {
    id: uid,
    postId: 0,
    title: meta.label,
    description: "",
    actionName: "开始探索",
    imgUrl: "",
    info: "",
    href: "",
    postIds: [],
    displayMode: blockType === "post-list" ? "list" : "carousel",
    blockType,
    colSpan: meta.defaultColSpan,
    rowSpan: meta.defaultRowSpan,
    eyebrow: "",
    tone: "default",
    overlayStyle: "none",
    align: "left",
    imagePosition: "left",
    showThumbnails: false,
    autoPlay: false,
    metricValue: "",
    metricLabel: "",
    links: [],
  };

  if (blockType === "stat-quote") {
    return {
      ...base,
      eyebrow: "EVERGREEN",
      title: "持续生长的数字花园",
      description: "记录长期思考、实验项目与值得反复阅读的笔记。",
      metricValue: "100+",
      metricLabel: "精选笔记",
      tone: "sage",
      actionName: "浏览全部",
      href: "/posts",
    };
  }

  if (blockType === "link-grid") {
    return {
      ...base,
      eyebrow: "SHORTCUTS",
      title: "常用入口",
      description: "精选专题与高频工具直达",
      tone: "muted",
      links: [
        {
          id: String(simpleHash(`link-1-${Date.now()}`)),
          label: "知识库书册",
          description: "系统化主题笔记",
          href: "/books",
          badge: "合集",
        },
        {
          id: String(simpleHash(`link-2-${Date.now()}`)),
          label: "工作台工具",
          description: "实用在线小工具",
          href: "/apps",
          badge: "工具",
        },
      ],
    };
  }

  if (blockType === "split-feature") {
    return {
      ...base,
      eyebrow: "FEATURED",
      title: "深度专题推荐",
      description: "用杂志感左右图文布局，呈现你最值得推荐的核心内容。",
      actionName: "立即阅读",
      tone: "warm",
    };
  }

  if (blockType === "post-list") {
    return {
      ...base,
      eyebrow: "READING LIST",
      title: "常青精选列表",
      description: "按顺序展示多篇常读文章",
      actionName: "全部文章",
      href: "/posts",
    };
  }

  if (blockType === "carousel") {
    return {
      ...base,
      eyebrow: "SPOTLIGHT",
      title: "精选轮播",
      autoPlay: true,
    };
  }

  return {
    ...base,
    eyebrow: "HIGHLIGHT",
    title: "新封面卡片",
    description: "点击右侧属性面板编辑封面图、标题与链接",
  };
}

function normalizeInitialCards(
  settings: ActivityCardFormProps["settings"]
): ActivityCardEntity[] {
  const sValue =
    (settings.find((e) => e.key === "activity_cards")?.value as string) || "";
  const raw = getActivityCardsFromSettingValue(sValue);
  return raw.map((e, idx) => {
    const blockType = resolveBlockType(e);
    const fallbackSpan = resolveGridSpan(e, idx, raw.length);
    return {
      ...e,
      id: String(e.id || simpleHash(`${e.postId}-${e.title}-${idx}`)),
      postId: Number(e.postId) || 0,
      title: e.title || "",
      description: e.description || "",
      imgUrl: e.imgUrl || "",
      info: e.info || "",
      href: e.href || "",
      actionName: e.actionName || "开始探索",
      postIds: Array.isArray(e.postIds)
        ? e.postIds
            .map((n: any) => Number(n))
            .filter((n: number) => Number.isFinite(n) && n > 0)
        : [],
      displayMode: blockType === "post-list" ? "list" : "carousel",
      blockType,
      colSpan: normalizeColSpan(e.colSpan) ?? fallbackSpan.colSpan,
      rowSpan: normalizeRowSpan(e.rowSpan) ?? fallbackSpan.rowSpan,
      eyebrow: e.eyebrow || "",
      tone: (e.tone as EvergreenTone) || "default",
      overlayStyle: (e.overlayStyle as EvergreenOverlayStyle) || "none",
      align: e.align === "center" ? "center" : "left",
      imagePosition: e.imagePosition === "right" ? "right" : "left",
      showThumbnails: Boolean(e.showThumbnails),
      autoPlay: Boolean(e.autoPlay),
      metricValue: e.metricValue || "",
      metricLabel: e.metricLabel || "",
      links: Array.isArray(e.links) ? e.links : [],
    };
  });
}

function stepSpan<T extends number>(list: T[], current: T, delta: -1 | 1): T {
  const idx = list.indexOf(current);
  if (idx === -1) return current;
  const nextIdx = Math.max(0, Math.min(list.length - 1, idx + delta));
  return list[nextIdx];
}

export function ActivityCardForm({ settings }: ActivityCardFormProps) {
  const initialCards = useMemo(
    () => normalizeInitialCards(settings),
    [settings]
  );

  const [items, setItems] = useState<ActivityCardEntity[]>(initialCards);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialCards[0] ? String(initialCards[0].id) : null
  );
  const [viewMode, setViewMode] = useState<"builder" | "preview">("builder");
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Drag-and-drop state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingPaletteType, setDraggingPaletteType] =
    useState<EvergreenBlockType | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Hydrated post summaries for live preview
  const [postPreviewMap, setPostPreviewMap] = useState<
    Record<number, ActivityCardPostItem>
  >({});

  // Resize drag tracking
  const resizeStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    startCol: EvergreenColSpan;
    startRow: EvergreenRowSpan;
    gridWidth: number;
  } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setItems(initialCards);
    setSelectedId((prev) =>
      prev && initialCards.some((c) => String(c.id) === prev)
        ? prev
        : initialCards[0]
          ? String(initialCards[0].id)
          : null
    );
    setIsDirty(false);
  }, [initialCards]);

  // Hydrate posts referenced by carousel/post-list blocks for accurate live preview
  const allReferencedPostIds = useMemo(() => {
    const ids = new Set<number>();
    for (const item of items) {
      if (Array.isArray(item.postIds)) {
        for (const id of item.postIds) {
          if (Number.isFinite(id) && id > 0 && !postPreviewMap[id]) {
            ids.add(id);
          }
        }
      }
    }
    return Array.from(ids);
  }, [items, postPreviewMap]);

  useEffect(() => {
    if (allReferencedPostIds.length === 0) return;
    let cancelled = false;
    fetch(`/api/search?ids=${encodeURIComponent(allReferencedPostIds.join(","))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data?.posts)) return;
        setPostPreviewMap((prev) => {
          const next = { ...prev };
          for (const p of data.posts) {
            next[p.id] = {
              id: p.id,
              title: p.title || `文章 #${p.id}`,
              excerpt: "",
              href: p.slug ? `/${p.slug}` : `/posts/${p.id}`,
              dateLabel: "",
            };
          }
          return next;
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [allReferencedPostIds]);

  // Pointer-based live resize on canvas
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const state = resizeStateRef.current;
      if (!state) return;

      const colPixelWidth = Math.max(48, state.gridWidth / 12);
      const deltaCols = Math.round((e.clientX - state.startX) / colPixelWidth);
      const deltaRows = Math.round((e.clientY - state.startY) / 110);

      const targetRawCol = Math.max(3, Math.min(12, state.startCol + deltaCols));
      const nearestCol = VALID_COL_SPANS.reduce((best, candidate) =>
        Math.abs(candidate - targetRawCol) < Math.abs(best - targetRawCol)
          ? candidate
          : best
      );
      const targetRow = Math.max(
        1,
        Math.min(3, state.startRow + deltaRows)
      ) as EvergreenRowSpan;

      setItems((prev) =>
        prev.map((item) =>
          String(item.id) === state.id
            ? { ...item, colSpan: nearestCol, rowSpan: targetRow }
            : item
        )
      );
      setIsDirty(true);
    };

    const handlePointerUp = () => {
      if (resizeStateRef.current) {
        resizeStateRef.current = null;
        document.body.style.userSelect = "";
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const selectedItem = useMemo(
    () => items.find((item) => String(item.id) === selectedId) || null,
    [items, selectedId]
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<ActivityCardEntity>) => {
      setItems((prev) =>
        prev.map((item) => {
          if (String(item.id) !== id) return item;
          const next = { ...item, ...patch };
          if (patch.blockType === "post-list") {
            next.displayMode = "list";
          } else if (patch.blockType === "carousel") {
            next.displayMode = "carousel";
          }
          return next;
        })
      );
      setIsDirty(true);
    },
    []
  );

  const handleAddBlock = (
    blockType: EvergreenBlockType,
    insertBeforeId?: string
  ) => {
    const created = createCardByType(blockType);
    setItems((prev) => {
      if (!insertBeforeId) {
        return [...prev, created];
      }
      const targetIdx = prev.findIndex(
        (item) => String(item.id) === insertBeforeId
      );
      if (targetIdx === -1) return [...prev, created];
      const next = [...prev];
      next.splice(targetIdx, 0, created);
      return next;
    });
    setSelectedId(String(created.id));
    setIsDirty(true);
  };

  const handleDuplicate = (item: ActivityCardEntity) => {
    const copy: ActivityCardEntity = {
      ...item,
      id: simpleHash(`${item.id}-copy-${Date.now()}`),
      title: item.title ? `${item.title} (副本)` : "副本卡片",
      links: Array.isArray(item.links)
        ? item.links.map((l) => ({ ...l }))
        : [],
      postIds: Array.isArray(item.postIds) ? [...item.postIds] : [],
    };
    setItems((prev) => {
      const idx = prev.findIndex((c) => String(c.id) === String(item.id));
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
    setSelectedId(String(copy.id));
    setIsDirty(true);
  };

  const handleDelete = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => String(item.id) !== id);
      if (selectedId === id) {
        setSelectedId(next[0] ? String(next[0].id) : null);
      }
      return next;
    });
    setIsDirty(true);
  };

  const handleReorder = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setItems((prev) => {
      const sourceIdx = prev.findIndex((c) => String(c.id) === sourceId);
      const targetIdx = prev.findIndex((c) => String(c.id) === targetId);
      if (sourceIdx === -1 || targetIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(sourceIdx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
    setIsDirty(true);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = EVERGREEN_LAYOUT_PRESETS.find((p) => p.id === presetId);
    if (!preset || items.length === 0) return;
    setItems((prev) =>
      prev.map((item, idx) => {
        const slot = preset.spans[idx % preset.spans.length];
        return {
          ...item,
          colSpan: slot.colSpan,
          rowSpan: slot.rowSpan,
        };
      })
    );
    setIsDirty(true);
    toast.success(`已应用「${preset.name}」网格排布`);
  };

  const handleReset = () => {
    setItems(initialCards);
    setSelectedId(initialCards[0] ? String(initialCards[0].id) : null);
    setIsDirty(false);
    toast("已还原为上次保存的配置");
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const serialized = items.map((item) => JSON.stringify(item));
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "activity_cards",
          value: serialized,
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setIsDirty(false);
      toast.success("常青圃布局与组件配置已保存并刷新首页");
    } catch {
      toast.error("保存失败，请稍后重试");
    } finally {
      setSaving(false);
    }
  };

  const previewCards: ActivityCardData[] = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        id: String(item.id),
        href: item.href || "#",
        posts: (item.postIds || [])
          .map((pid) => postPreviewMap[pid])
          .filter((p): p is ActivityCardPostItem => Boolean(p)),
      })),
    [items, postPreviewMap]
  );

  return (
    <VStack gap={4} width="100%">
      {/* Top Action Toolbar */}
      <HStack justify="between" vAlign="center" wrap="wrap" gap={3} width="100%">
        <HStack gap={2} vAlign="center" wrap="wrap">
          <ToggleButtonGroup
            type="single"
            label="视图模式"
            size="sm"
            value={viewMode}
            onChange={(val) => {
              if (val === "builder" || val === "preview") {
                setViewMode(val);
              }
            }}
          >
            <ToggleButton
              value="builder"
              label="拖拽搭建画布"
              icon={<LayoutGrid className="size-3.5" />}
            />
            <ToggleButton
              value="preview"
              label="首页真实预览"
              icon={<Eye className="size-3.5" />}
            />
          </ToggleButtonGroup>

          <Text type="supporting" color="secondary" hasTabularNumbers>
            共 {items.length} 个模块
          </Text>

          {isDirty ? (
            <Badge variant="warning" label="有未保存更改" />
          ) : null}
        </HStack>

        <HStack gap={2} vAlign="center" wrap="wrap">
          {items.length > 0 && (
            <Selector
              label="套用布局预设"
              isLabelHidden
              size="sm"
              width={168}
              placeholder="套用网格模板…"
              value={undefined}
              onChange={(val) => {
                if (val) handleApplyPreset(val);
              }}
              options={EVERGREEN_LAYOUT_PRESETS.map((p) => ({
                value: p.id,
                label: p.name,
                description: p.description,
              }))}
            />
          )}

          {isDirty && (
            <Button
              size="sm"
              variant="ghost"
              label="还原"
              icon={<RotateCcw className="size-3.5" />}
              onClick={handleReset}
            />
          )}

          <Button
            size="sm"
            variant="primary"
            label={saving ? "保存中…" : "保存配置"}
            icon={<Save className="size-3.5" />}
            isLoading={saving}
            isDisabled={saving}
            onClick={handleSaveAll}
          />
        </HStack>
      </HStack>

      {/* Component Palette Bar (Click or Drag onto Canvas) */}
      {viewMode === "builder" && (
        <Card padding={3} variant="muted" className="w-full">
          <VStack gap={2} width="100%">
            <HStack justify="between" vAlign="center" width="100%" wrap="wrap" gap={2}>
              <HStack gap={1.5} vAlign="center">
                <Sparkles className="size-3.5 text-[var(--color-text-secondary)]" />
                <Text type="label" color="secondary">
                  组件库（点击添加，或直接拖拽到下方画布的任意模块上插入）
                </Text>
              </HStack>
              <Text type="supporting" color="secondary">
                12 列 Bento 网格 · 拖动模块可重排，拖动右下角手柄可实时缩放宽高
              </Text>
            </HStack>

            <HStack gap={2} wrap="wrap" width="100%">
              {EVERGREEN_BLOCK_TYPES.map((block) => (
                <button
                  key={block.value}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    setDraggingPaletteType(block.value);
                    setDraggingId(null);
                    e.dataTransfer.effectAllowed = "copy";
                    e.dataTransfer.setData("text/plain", `palette:${block.value}`);
                  }}
                  onDragEnd={() => {
                    setDraggingPaletteType(null);
                    setDragOverId(null);
                  }}
                  onClick={() => handleAddBlock(block.value)}
                  title={block.shortDesc}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] shadow-sm transition-all hover:border-sky-400 hover:shadow cursor-grab active:cursor-grabbing"
                >
                  {BLOCK_ICONS[block.value]}
                  <span>{block.label}</span>
                  <Plus className="size-3 opacity-60" />
                </button>
              ))}
            </HStack>
          </VStack>
        </Card>
      )}

      {viewMode === "preview" ? (
        <Card padding={5} variant="muted" className="w-full">
          <VStack gap={3} width="100%">
            <HStack justify="between" vAlign="center" width="100%">
              <Text type="label" color="secondary">
                首页常青圃真实布局预览（容器标题已采用语义化 H2）
              </Text>
              <Text type="supporting" color="secondary">
                轮播/列表文章的摘要与封面图将在首页服务端自动补全
              </Text>
            </HStack>
            {previewCards.length > 0 ? (
              <EvergreenHeroCollage cards={previewCards} />
            ) : (
              <EmptyState
                isCompact
                title="暂无常青圃组件"
                description="切回「拖拽搭建画布」从组件库添加你的第一个模块。"
              />
            )}
          </VStack>
        </Card>
      ) : (
        /* Split Workspace: 12-Col Bento Canvas + Live Property Inspector */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start w-full">
          {/* Left: Interactive Bento Grid Canvas */}
          <div className="xl:col-span-8 w-full">
            <Card padding={4} variant="muted" className="w-full">
              {items.length === 0 ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggingPaletteType) {
                      handleAddBlock(draggingPaletteType);
                      setDraggingPaletteType(null);
                    }
                  }}
                  className="py-10"
                >
                  <EmptyState
                    isCompact
                    title="画布为空"
                    description="从上方组件库点击或拖拽任意组件到这里，开始搭建你的首页常青圃。"
                  />
                </div>
              ) : (
                <div
                  ref={canvasRef}
                  className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 md:auto-rows-[132px] lg:auto-rows-[132px] gap-3 grid-flow-dense w-full"
                >
                  {items.map((item, idx) => {
                    const idStr = String(item.id);
                    const isSelected = selectedId === idStr;
                    const isDragging = draggingId === idStr;
                    const isDragOver = dragOverId === idStr && draggingId !== idStr;
                    const blockType = resolveBlockType(item);
                    const { colSpan, rowSpan } = resolveGridSpan(
                      item,
                      idx,
                      items.length
                    );
                    const blockMeta = EVERGREEN_BLOCK_TYPES.find(
                      (b) => b.value === blockType
                    );
                    const { surface, isDarkSurface } = getToneClasses(item.tone);
                    const hasBgImage =
                      (blockType === "hero-image" ||
                        blockType === "carousel" ||
                        blockType === "split-feature") &&
                      Boolean(item.imgUrl);

                    return (
                      <div
                        key={idStr}
                        draggable
                        onClick={() => setSelectedId(idStr)}
                        onDragStart={(e) => {
                          setDraggingId(idStr);
                          setDraggingPaletteType(null);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", idStr);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverId !== idStr) {
                            setDragOverId(idStr);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverId === idStr) {
                            setDragOverId(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggingPaletteType) {
                            handleAddBlock(draggingPaletteType, idStr);
                          } else if (draggingId) {
                            handleReorder(draggingId, idStr);
                          }
                          setDraggingId(null);
                          setDraggingPaletteType(null);
                          setDragOverId(null);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverId(null);
                        }}
                        className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border transition-all select-none cursor-pointer ${
                          COL_SPAN_CLASSES[colSpan]
                        } ${ROW_SPAN_CLASSES[rowSpan]} min-h-[132px] ${
                          hasBgImage ? "border-transparent" : surface
                        } ${
                          isSelected
                            ? "ring-2 ring-sky-500 ring-offset-2 ring-offset-[var(--color-background-muted)] shadow-md"
                            : "hover:ring-1 hover:ring-sky-400/60"
                        } ${isDragging ? "opacity-40 scale-[0.98]" : ""} ${
                          isDragOver
                            ? "ring-2 ring-dashed ring-amber-500 scale-[1.01]"
                            : ""
                        }`}
                      >
                        {/* Optional background thumbnail preview */}
                        {hasBgImage && (
                          <>
                            <CoverImage
                              src={item.imgUrl}
                              fallbackSrc={`/img/covers/cover-${(idx % 6) + 1}.svg`}
                              alt={item.title || "封面"}
                              width={480}
                              height={270}
                              className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/30 pointer-events-none" />
                          </>
                        )}

                        {/* Top Bar: Drag Handle + Type + Span + Quick Actions */}
                        <div className="relative z-10 flex items-center justify-between gap-1.5 px-2.5 pt-2">
                          <div className="flex items-center gap-1 min-w-0">
                            <span
                              title="拖拽排序"
                              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium cursor-grab active:cursor-grabbing ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-white backdrop-blur-sm"
                                  : "bg-[var(--color-background-muted)] text-[var(--color-text-secondary)]"
                              }`}
                            >
                              <GripVertical className="size-3" />
                              {blockMeta?.label || blockType}
                            </span>

                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-mono tabular-nums ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-white/90 backdrop-blur-sm"
                                  : "bg-[var(--color-background-muted)] text-[var(--color-text-secondary)]"
                              }`}
                            >
                              {colSpan}×{rowSpan}
                            </span>
                          </div>

                          <div
                            className="flex items-center gap-0.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              title="复制模块"
                              onClick={() => handleDuplicate(item)}
                              className={`rounded p-1 transition-colors ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-white hover:bg-black/65"
                                  : "bg-[var(--color-background-surface)]/90 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                              }`}
                            >
                              <Copy className="size-3" />
                            </button>
                            <button
                              type="button"
                              title="删除模块"
                              onClick={() => handleDelete(idStr)}
                              className={`rounded p-1 transition-colors ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-rose-300 hover:bg-rose-600 hover:text-white"
                                  : "bg-[var(--color-background-surface)]/90 text-rose-600 hover:bg-rose-50"
                              }`}
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        </div>

                        {/* Middle Content Preview */}
                        <div className="relative z-10 flex flex-col gap-0.5 px-3 py-2 min-w-0">
                          {item.eyebrow ? (
                            <span
                              className={`text-[10px] font-semibold uppercase tracking-wider truncate ${
                                hasBgImage || isDarkSurface
                                  ? "text-white/75"
                                  : "text-[var(--color-text-secondary)]"
                              }`}
                            >
                              {item.eyebrow}
                            </span>
                          ) : null}

                          {blockType === "stat-quote" && item.metricValue ? (
                            <span
                              className={`text-xl font-bold leading-none tabular-nums ${
                                hasBgImage || isDarkSurface
                                  ? "text-white"
                                  : "text-[var(--color-text-primary)]"
                              }`}
                            >
                              {item.metricValue}
                            </span>
                          ) : null}

                          <span
                            className={`text-sm font-semibold leading-snug line-clamp-1 ${
                              hasBgImage || isDarkSurface
                                ? "text-white"
                                : "text-[var(--color-text-primary)]"
                            }`}
                          >
                            {item.title || "未命名模块"}
                          </span>

                          {item.description ? (
                            <span
                              className={`text-xs line-clamp-1 ${
                                hasBgImage || isDarkSurface
                                  ? "text-white/80"
                                  : "text-[var(--color-text-secondary)]"
                              }`}
                            >
                              {item.description}
                            </span>
                          ) : null}

                          {(blockType === "carousel" || blockType === "post-list") && (
                            <span
                              className={`text-[11px] ${
                                hasBgImage || isDarkSurface
                                  ? "text-white/75"
                                  : "text-[var(--color-text-secondary)]"
                              }`}
                            >
                              已关联 {item.postIds?.length || 0} 篇文章
                            </span>
                          )}

                          {blockType === "link-grid" && (
                            <span
                              className={`text-[11px] ${
                                hasBgImage || isDarkSurface
                                  ? "text-white/75"
                                  : "text-[var(--color-text-secondary)]"
                              }`}
                            >
                              已配置 {item.links?.length || 0} 个快捷入口
                            </span>
                          )}
                        </div>

                        {/* Bottom Bar: Quick Width/Height Steppers + Corner Drag-Resize Handle */}
                        <div
                          className="relative z-10 flex items-center justify-between gap-1 px-2.5 pb-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              title="减小宽度"
                              onClick={() =>
                                updateItem(idStr, {
                                  colSpan: stepSpan(VALID_COL_SPANS, colSpan, -1),
                                })
                              }
                              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-white hover:bg-black/65"
                                  : "bg-[var(--color-background-surface)]/90 border border-[var(--color-border)] text-[var(--color-text-primary)]"
                              }`}
                            >
                              宽-
                            </button>
                            <button
                              type="button"
                              title="增大宽度"
                              onClick={() =>
                                updateItem(idStr, {
                                  colSpan: stepSpan(VALID_COL_SPANS, colSpan, 1),
                                })
                              }
                              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-white hover:bg-black/65"
                                  : "bg-[var(--color-background-surface)]/90 border border-[var(--color-border)] text-[var(--color-text-primary)]"
                              }`}
                            >
                              宽+
                            </button>
                            <button
                              type="button"
                              title="切换高度"
                              onClick={() =>
                                updateItem(idStr, {
                                  rowSpan: ((rowSpan % 3) + 1) as EvergreenRowSpan,
                                })
                              }
                              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                hasBgImage || isDarkSurface
                                  ? "bg-black/45 text-white hover:bg-black/65"
                                  : "bg-[var(--color-background-surface)]/90 border border-[var(--color-border)] text-[var(--color-text-primary)]"
                              }`}
                            >
                              高 {rowSpan}
                            </button>
                          </div>

                          {/* Corner drag-to-resize handle */}
                          <button
                            type="button"
                            title="按住拖动缩放宽高"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              const gridWidth =
                                canvasRef.current?.getBoundingClientRect().width ||
                                720;
                              resizeStateRef.current = {
                                id: idStr,
                                startX: e.clientX,
                                startY: e.clientY,
                                startCol: colSpan,
                                startRow: rowSpan,
                                gridWidth,
                              };
                              document.body.style.userSelect = "none";
                              setSelectedId(idStr);
                            }}
                            className={`rounded p-1 cursor-nwse-resize transition-colors ${
                              hasBgImage || isDarkSurface
                                ? "bg-black/45 text-white/90 hover:bg-black/70"
                                : "bg-[var(--color-background-surface)]/90 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                            }`}
                          >
                            <MoveDiagonal2 className="size-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* Right: Live Inspector Panel */}
          <div className="xl:col-span-4 w-full">
            <Card padding={4} className="w-full">
              {selectedItem ? (
                <BlockInspector
                  key={String(selectedItem.id)}
                  item={selectedItem}
                  onChange={(patch) => updateItem(String(selectedItem.id), patch)}
                  onDuplicate={() => handleDuplicate(selectedItem)}
                  onDelete={() => handleDelete(String(selectedItem.id))}
                />
              ) : (
                <EmptyState
                  isCompact
                  title="未选中模块"
                  description="点击左侧画布中的任意模块即可实时编辑它的内容、布局与风格。"
                />
              )}
            </Card>
          </div>
        </div>
      )}
    </VStack>
  );
}

function BlockInspector({
  item,
  onChange,
  onDuplicate,
  onDelete,
}: {
  item: ActivityCardEntity;
  onChange: (patch: Partial<ActivityCardEntity>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const [postIdInput, setPostIdInput] = useState(
    item.postId ? String(item.postId) : ""
  );
  const [loadingPost, setLoadingPost] = useState(false);

  const blockType = resolveBlockType(item);
  const colSpan = normalizeColSpan(item.colSpan) ?? 6;
  const rowSpan = normalizeRowSpan(item.rowSpan) ?? 2;

  const handleLoadPost = async () => {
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

      onChange({
        postId: parsedId,
        title: post.title || "",
        description: post.excerpt || "",
        href: post.slug ? `/${post.slug}` : post.id ? `/posts/${post.id}` : "",
        imgUrl: coverUrl,
      });
      toast.success("已填入文章信息");
    } catch {
      toast.error("加载文章数据失败");
    } finally {
      setLoadingPost(false);
    }
  };

  const links = Array.isArray(item.links) ? item.links : [];

  const handleAddLink = () => {
    const next: EvergreenLinkItem[] = [
      ...links,
      {
        id: String(simpleHash(`lnk-${Date.now()}-${Math.random()}`)),
        label: "新入口",
        description: "",
        href: "/",
        badge: "",
      },
    ];
    onChange({ links: next });
  };

  const handleUpdateLink = (index: number, patch: Partial<EvergreenLinkItem>) => {
    const next = links.map((l, i) => (i === index ? { ...l, ...patch } : l));
    onChange({ links: next });
  };

  const handleRemoveLink = (index: number) => {
    onChange({ links: links.filter((_, i) => i !== index) });
  };

  return (
    <VStack gap={4} width="100%">
      <HStack justify="between" vAlign="center" width="100%">
        <Heading level={4}>模块属性设置</Heading>
        <HStack gap={1}>
          <IconButton
            size="sm"
            variant="ghost"
            label="复制模块"
            tooltip="复制模块"
            icon={<Copy className="size-3.5" />}
            onClick={onDuplicate}
          />
          <IconButton
            size="sm"
            variant="ghost"
            label="删除模块"
            tooltip="删除模块"
            icon={<Trash2 className="size-3.5" />}
            onClick={onDelete}
          />
        </HStack>
      </HStack>

      <Divider />

      {/* Block Type & Grid Size */}
      <VStack gap={3} width="100%">
        <Selector
          label="组件形态"
          width="100%"
          value={blockType}
          onChange={(val) => {
            if (val) {
              onChange({ blockType: val as EvergreenBlockType });
            }
          }}
          options={EVERGREEN_BLOCK_TYPES.map((b) => ({
            value: b.value,
            label: b.label,
            description: b.shortDesc,
          }))}
        />

        <div className="grid grid-cols-2 gap-2.5 w-full">
          <Selector
            label="宽度（12 列）"
            width="100%"
            value={String(colSpan)}
            onChange={(val) => {
              const parsed = normalizeColSpan(val);
              if (parsed) onChange({ colSpan: parsed });
            }}
            options={EVERGREEN_COL_SPAN_OPTIONS.map((o) => ({
              value: String(o.value),
              label: o.label,
            }))}
          />

          <Selector
            label="高度（行）"
            width="100%"
            value={String(rowSpan)}
            onChange={(val) => {
              const parsed = normalizeRowSpan(val);
              if (parsed) onChange({ rowSpan: parsed });
            }}
            options={EVERGREEN_ROW_SPAN_OPTIONS.map((o) => ({
              value: String(o.value),
              label: o.label,
            }))}
          />
        </div>
      </VStack>

      <Divider />

      {/* Quick Fetch from Post */}
      {(blockType === "hero-image" || blockType === "split-feature") && (
        <HStack gap={2} vAlign="end" width="100%">
          <TextInput
            type="text"
            inputMode="numeric"
            label="关联文章 ID（可选，自动拉取）"
            placeholder="输入文章 ID"
            value={postIdInput}
            onChange={(val) => {
              setPostIdInput(val);
              onChange({ postId: parseInt(val, 10) || 0 });
            }}
            width="100%"
          />
          <Button
            size="md"
            variant="secondary"
            label="拉取"
            isLoading={loadingPost}
            isDisabled={loadingPost}
            onClick={handleLoadPost}
          />
        </HStack>
      )}

      {/* Core Copy Fields */}
      <VStack gap={3} width="100%">
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <TextInput
            label="眉标（Eyebrow）"
            placeholder="如：精选 / TOOLS"
            value={item.eyebrow || ""}
            onChange={(val) => onChange({ eyebrow: val })}
            width="100%"
          />
          <TextInput
            label="行动文案"
            placeholder="开始探索"
            value={item.actionName || ""}
            onChange={(val) => onChange({ actionName: val })}
            width="100%"
          />
        </div>

        <TextInput
          label="容器标题（H2）"
          isRequired
          placeholder="输入主标题"
          value={item.title || ""}
          onChange={(val) => onChange({ title: val })}
          width="100%"
        />

        <TextArea
          label="描述文案"
          rows={2}
          placeholder="简短介绍这个容器或推荐内容"
          value={item.description || ""}
          onChange={(val) => onChange({ description: val })}
          width="100%"
        />

        <TextInput
          label="跳转链接"
          placeholder="/posts/127 或 /apps"
          value={item.href || ""}
          onChange={(val) => onChange({ href: val })}
          width="100%"
        />

        {(blockType === "hero-image" ||
          blockType === "split-feature" ||
          blockType === "carousel") && (
          <TextInput
            label="封面图片 URL"
            placeholder="https://... 或 /api/files/..."
            value={item.imgUrl || ""}
            onChange={(val) => onChange({ imgUrl: val })}
            width="100%"
          />
        )}

        <TextInput
          label="角标 / 附加说明（可选）"
          placeholder="如：置顶 / 2026 更新"
          value={item.info || ""}
          onChange={(val) => onChange({ info: val })}
          width="100%"
        />
      </VStack>

      <Divider />

      {/* Style & Block-Specific Options */}
      <VStack gap={3} width="100%">
        {(blockType === "hero-image" || blockType === "carousel") && (
          <Selector
            label="封面图文风格"
            width="100%"
            value={item.overlayStyle || "none"}
            onChange={(val) =>
              onChange({
                overlayStyle: (val as EvergreenOverlayStyle) || "none",
              })
            }
            options={[
              { value: "none", label: "图文分离（推荐 · 无遮罩）" },
              { value: "subtle", label: "轻柔底部渐变遮罩" },
              { value: "glass", label: "底部毛玻璃浮卡" },
              { value: "dark", label: "深邃渐变遮罩" },
            ]}
          />
        )}

        {(blockType === "post-list" ||
          blockType === "split-feature" ||
          blockType === "stat-quote" ||
          blockType === "link-grid") && (
          <VStack gap={1.5} width="100%">
            <Text type="label">容器配色风格</Text>
            <div className="grid grid-cols-2 gap-1.5 w-full">
              {EVERGREEN_TONE_OPTIONS.map((t) => {
                const active = (item.tone || "default") === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => onChange({ tone: t.value })}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-all ${
                      active
                        ? "border-sky-500 ring-1 ring-sky-500 font-semibold"
                        : "border-[var(--color-border)] hover:border-sky-400/60"
                    }`}
                  >
                    <span
                      className={`size-4 shrink-0 rounded-full border ${t.previewClass}`}
                    />
                    <span className="truncate text-[var(--color-text-primary)]">
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </VStack>
        )}

        {blockType === "split-feature" && (
          <Selector
            label="图片位置"
            width="100%"
            value={item.imagePosition || "left"}
            onChange={(val) =>
              onChange({ imagePosition: val === "right" ? "right" : "left" })
            }
            options={[
              { value: "left", label: "左图右文" },
              { value: "right", label: "左文右图" },
            ]}
          />
        )}

        {blockType === "stat-quote" && (
          <>
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <TextInput
                label="亮点数值"
                placeholder="如：42 / 2026"
                value={item.metricValue || ""}
                onChange={(val) => onChange({ metricValue: val })}
                width="100%"
              />
              <TextInput
                label="数值说明"
                placeholder="如：篇精选长文"
                value={item.metricLabel || ""}
                onChange={(val) => onChange({ metricLabel: val })}
                width="100%"
              />
            </div>

            <Selector
              label="对齐方式"
              width="100%"
              value={item.align || "left"}
              onChange={(val) =>
                onChange({ align: val === "center" ? "center" : "left" })
              }
              options={[
                { value: "left", label: "左对齐（杂志风）" },
                { value: "center", label: "居中对齐（宣言卡）" },
              ]}
            />
          </>
        )}

        {blockType === "carousel" && (
          <Switch
            size="sm"
            label="自动轮播切换"
            value={Boolean(item.autoPlay)}
            onChange={(checked) => onChange({ autoPlay: checked })}
          />
        )}

        {blockType === "post-list" && (
          <Switch
            size="sm"
            label="列表中显示封面缩略图"
            value={Boolean(item.showThumbnails)}
            onChange={(checked) => onChange({ showThumbnails: checked })}
          />
        )}

        {(blockType === "carousel" || blockType === "post-list") && (
          <PostPicker
            label="容器内的文章（支持排序）"
            description={
              item.postIds && item.postIds.length > 0
                ? `已选 ${item.postIds.length} 篇文章`
                : "搜索并添加要在此容器展示的文章"
            }
            value={item.postIds || []}
            onChange={(nextIds) => onChange({ postIds: nextIds })}
          />
        )}

        {(blockType === "link-grid" ||
          blockType === "carousel" ||
          blockType === "post-list") && (
          <VStack gap={2} width="100%">
            <HStack justify="between" vAlign="center" width="100%">
              <Text type="label">
                {blockType === "link-grid"
                  ? `快捷入口列表 (${links.length})`
                  : `自定义链接（与文章混排 · ${links.length}）`}
              </Text>
              <Button
                size="sm"
                variant="secondary"
                label="新增链接"
                icon={<Plus className="size-3.5" />}
                onClick={handleAddLink}
              />
            </HStack>

            {links.map((lnk, idx) => (
              <Card key={lnk.id || idx} padding={3} variant="muted" className="w-full">
                <VStack gap={2} width="100%">
                  <HStack gap={2} vAlign="center" width="100%">
                    <TextInput
                      label="名称"
                      isLabelHidden
                      size="sm"
                      placeholder="链接名称"
                      value={lnk.label}
                      onChange={(val) => handleUpdateLink(idx, { label: val })}
                      width="100%"
                    />
                    <TextInput
                      label="角标"
                      isLabelHidden
                      size="sm"
                      placeholder="角标/日期"
                      value={lnk.badge || ""}
                      onChange={(val) => handleUpdateLink(idx, { badge: val })}
                      width={88}
                    />
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label="删除链接"
                      icon={<Trash2 className="size-3.5" />}
                      onClick={() => handleRemoveLink(idx)}
                    />
                  </HStack>
                  <TextInput
                    label="链接地址"
                    isLabelHidden
                    size="sm"
                    placeholder="/navigation 或 https://..."
                    value={lnk.href}
                    onChange={(val) => handleUpdateLink(idx, { href: val })}
                    width="100%"
                  />
                  <TextInput
                    label="简短说明"
                    isLabelHidden
                    size="sm"
                    placeholder="简短说明（可选）"
                    value={lnk.description || ""}
                    onChange={(val) =>
                      handleUpdateLink(idx, { description: val })
                    }
                    width="100%"
                  />
                  {(blockType === "carousel" ||
                    (blockType === "post-list" && item.showThumbnails)) && (
                    <TextInput
                      label="封面图 URL"
                      isLabelHidden
                      size="sm"
                      placeholder="封面图片 URL（可选）"
                      value={lnk.imgUrl || ""}
                      onChange={(val) =>
                        handleUpdateLink(idx, { imgUrl: val })
                      }
                      width="100%"
                    />
                  )}
                </VStack>
              </Card>
            ))}
          </VStack>
        )}
      </VStack>
    </VStack>
  );
}
