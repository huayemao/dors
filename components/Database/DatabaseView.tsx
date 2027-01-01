"use client";

import React, { useEffect, useMemo, useState } from "react";
import NextLink from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Code2,
  Columns3,
  Copy,
  ExternalLink,
  FilePlus2,
  Filter,
  LayoutGrid,
  Pencil,
  Plus,
  Save,
  Settings2,
  Share2,
  SlidersHorizontal,
  Table2,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Table, pixel } from "@astryxdesign/core/Table";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { OverflowList } from "@astryxdesign/core/OverflowList";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { Link } from "@astryxdesign/core/Link";
import { CoverImage } from "@/components/CoverImage";
import { getDateString } from "@/lib/utils";

import {
  DatabaseColumn,
  DatabaseDocument,
  DatabaseRow,
  DatabaseSchema,
  DatabaseSortOrder,
  DatabaseSortRule,
  DatabaseViewConfig,
  DatabaseViewLayout,
  applyDatabaseFilters,
  buildDefaultViews,
  exportDatabaseAsMarkdownList,
  getDistinctValues,
  parseMarkdownDatabase,
  serializeDatabaseToMarkdown,
  sortDatabaseRows,
} from "@/lib/isomorphic/database";
import { RecordFormDialog, RecordFormFields } from "./RecordFormDialog";
import { SchemaDialog } from "./SchemaDialog";
import { ViewConfigDialog } from "./ViewConfigDialog";

const MARKDOWN_TAB_ID = "__markdown__";

interface DatabaseViewProps {
  postId?: number;
  title?: string | null;
  excerpt?: string | null;
  coverImage?: any;
  category?: { id: number; name: string | null } | null;
  updatedAt?: Date | string | null;
  tags?: Array<{ id: number; name: string | null }>;
  initialContent: string;
  /** When provided, changes propagate to an outer form (e.g. PostEditor) instead of saving directly */
  onContentChange?: (nextMarkdown: string) => void;
  /** Starts in inline edit mode (e.g. inside PostEditor) */
  editable?: boolean;
  /** Whether the current viewer is authenticated to see and toggle the edit button */
  canEdit?: boolean;
}

function isExternalUrl(url: string): boolean {
  return url.startsWith("http://") || url.startsWith("https://");
}

function getHostname(url: string): string {
  if (!isExternalUrl(url)) return url;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getViewIcon(type: DatabaseViewLayout) {
  switch (type) {
    case "gallery":
      return <LayoutGrid className="size-3.5" />;
    case "board":
      return <Columns3 className="size-3.5" />;
    case "table":
      return <Table2 className="size-3.5" />;
    case "form":
      return <FilePlus2 className="size-3.5" />;
  }
}

export function DatabaseView({
  postId,
  title,
  excerpt,
  coverImage,
  category,
  updatedAt,
  tags,
  initialContent,
  onContentChange,
  editable = false,
  canEdit = editable,
}: DatabaseViewProps) {
  const [doc, setDoc] = useState<DatabaseDocument>(() =>
    parseMarkdownDatabase(initialContent)
  );

  const views = useMemo<DatabaseViewConfig[]>(() => {
    if (doc.schema.views && doc.schema.views.length > 0) {
      return doc.schema.views;
    }
    return buildDefaultViews(
      doc.schema.columns,
      doc.schema.defaultView,
      doc.schema.groupBy
    ).views;
  }, [doc.schema]);

  const defaultViewId = useMemo(() => {
    if (
      doc.schema.defaultViewId &&
      views.some((v) => v.id === doc.schema.defaultViewId)
    ) {
      return doc.schema.defaultViewId;
    }
    return views[0]?.id || "gallery";
  }, [doc.schema.defaultViewId, views]);

  const [activeTabId, setActiveTabId] = useState<string>(defaultViewId);

  // Sync initial view from URL `?view=<id>` for shareable custom view links
  useEffect(() => {
    if (typeof window === "undefined" || onContentChange) return;
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    if (!viewParam) return;
    if (viewParam === MARKDOWN_TAB_ID) {
      setActiveTabId(MARKDOWN_TAB_ID);
      return;
    }
    const matched = views.find((v) => v.id === viewParam);
    if (matched) {
      setActiveTabId(matched.id);
    }
  }, [views, onContentChange]);

  const activeView = useMemo<DatabaseViewConfig | null>(() => {
    if (activeTabId === MARKDOWN_TAB_ID) return null;
    return views.find((v) => v.id === activeTabId) || views[0] || null;
  }, [activeTabId, views]);

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [groupByOverride, setGroupByOverride] = useState<string | null>(null);
  const [sortsOverride, setSortsOverride] = useState<DatabaseSortRule[] | null>(
    null
  );
  const [isSortPanelOpen, setIsSortPanelOpen] = useState(false);

  const [isEditMode, setIsEditMode] = useState(editable);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editingRow, setEditingRow] = useState<DatabaseRow | null>(null);
  const [isRecordDialogOpen, setIsRecordDialogOpen] = useState(false);
  const [isSchemaDialogOpen, setIsSchemaDialogOpen] = useState(false);

  const [editingViewConfig, setEditingViewConfig] =
    useState<DatabaseViewConfig | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  // Inline Form View state
  const [inlineFormValues, setInlineFormValues] = useState<
    Record<string, string>
  >({});

  // Markdown View draft state
  const [markdownDraft, setMarkdownDraft] = useState<string>(() =>
    serializeDatabaseToMarkdown(parseMarkdownDatabase(initialContent))
  );

  const commitDoc = (nextDoc: DatabaseDocument) => {
    setDoc(nextDoc);
    const md = serializeDatabaseToMarkdown(nextDoc);
    setMarkdownDraft(md);
    setIsDirty(true);
    onContentChange?.(md);
  };

  const handleSelectTab = (nextTabId: string) => {
    setActiveTabId(nextTabId);
    setGroupFilter("all");
    setGroupByOverride(null);
    setSortsOverride(null);
    setIsSortPanelOpen(false);

    if (typeof window !== "undefined" && !onContentChange) {
      const url = new URL(window.location.href);
      if (nextTabId === defaultViewId) {
        url.searchParams.delete("view");
      } else {
        url.searchParams.set("view", nextTabId);
      }
      window.history.replaceState(null, "", url.toString());
    }
  };

  const handleShareView = async () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const shareId = activeView ? activeView.id : MARKDOWN_TAB_ID;
    url.searchParams.set("view", shareId);
    try {
      await navigator.clipboard?.writeText(url.toString());
      toast.success(
        activeView
          ? `已复制视图「${activeView.name}」的分享链接`
          : "已复制当前链接"
      );
    } catch {
      toast.error("复制失败");
    }
  };

  const titleCol = useMemo(
    () =>
      doc.schema.columns.find((c) => c.type === "title")?.key ||
      doc.schema.columns[0]?.key ||
      "名称",
    [doc.schema.columns]
  );
  const urlCol = useMemo(
    () => doc.schema.columns.find((c) => c.type === "url")?.key,
    [doc.schema.columns]
  );
  const imageCol = useMemo(
    () => doc.schema.columns.find((c) => c.type === "image")?.key,
    [doc.schema.columns]
  );
  const descCol = useMemo(
    () =>
      doc.schema.columns.find((c) => c.type === "text" && c.key !== titleCol)
        ?.key,
    [doc.schema.columns, titleCol]
  );

  const effectiveGroupBy = useMemo(() => {
    const candidate =
      groupByOverride !== null
        ? groupByOverride
        : activeView?.groupBy || doc.schema.groupBy || "";
    if (candidate && doc.schema.columns.some((c) => c.key === candidate)) {
      return candidate;
    }
    return doc.schema.columns.find((c) => c.type === "select")?.key || "";
  }, [groupByOverride, activeView, doc.schema]);

  const effectiveSorts = useMemo<DatabaseSortRule[]>(() => {
    if (sortsOverride !== null) return sortsOverride;
    return activeView?.sorts || [];
  }, [sortsOverride, activeView]);

  // Apply view's persistent filters first, then interactive groupFilter + search, then multi-field sorts
  const viewFilteredRows = useMemo(
    () => applyDatabaseFilters(doc.rows, activeView?.filters),
    [doc.rows, activeView?.filters]
  );

  const groupValues = useMemo(
    () =>
      effectiveGroupBy
        ? getDistinctValues(viewFilteredRows, effectiveGroupBy)
        : [],
    [viewFilteredRows, effectiveGroupBy]
  );

  const normalizedQuery = search.trim().toLowerCase();

  const processedRows = useMemo(() => {
    const matched = viewFilteredRows.filter((row) => {
      if (groupFilter !== "all" && effectiveGroupBy) {
        const cellVal = (row[effectiveGroupBy] || "").trim() || "未分类";
        if (cellVal !== groupFilter) return false;
      }
      if (!normalizedQuery) return true;
      return doc.schema.columns.some((col) =>
        (row[col.key] || "").toLowerCase().includes(normalizedQuery)
      );
    });
    return sortDatabaseRows(matched, effectiveSorts, doc.schema.columns);
  }, [
    viewFilteredRows,
    doc.schema.columns,
    groupFilter,
    effectiveGroupBy,
    normalizedQuery,
    effectiveSorts,
  ]);

  const boardGroups = useMemo(() => {
    if (!effectiveGroupBy) {
      return [{ name: "全部记录", rows: processedRows }];
    }
    const order: string[] = [];
    const map = new Map<string, DatabaseRow[]>();
    for (const row of processedRows) {
      const key = (row[effectiveGroupBy] || "").trim() || "未分类";
      if (!map.has(key)) {
        map.set(key, []);
        order.push(key);
      }
      map.get(key)!.push(row);
    }
    return order.map((name) => ({ name, rows: map.get(name) || [] }));
  }, [processedRows, effectiveGroupBy]);

  const handleSaveRecord = (saved: DatabaseRow) => {
    const exists = doc.rows.some((r) => r._id === saved._id);
    const nextRows = exists
      ? doc.rows.map((r) => (r._id === saved._id ? saved : r))
      : [...doc.rows, saved];
    commitDoc({ ...doc, rows: nextRows });
  };

  const handleDeleteRecord = (rowId: string) => {
    commitDoc({ ...doc, rows: doc.rows.filter((r) => r._id !== rowId) });
  };

  const handleSaveSchema = (
    nextSchema: DatabaseSchema,
    renameMap: Record<string, string>
  ) => {
    const nextRows = doc.rows.map((row) => {
      const updated: DatabaseRow = { _id: row._id };
      for (const col of nextSchema.columns) {
        const oldKey = Object.keys(renameMap).find(
          (k) => renameMap[k] === col.key
        );
        updated[col.key] = oldKey ? row[oldKey] ?? "" : row[col.key] ?? "";
      }
      return updated;
    });
    setGroupByOverride(null);
    setSortsOverride(null);
    commitDoc({ ...doc, schema: nextSchema, rows: nextRows });
    toast.success("字段结构已更新");
  };

  const handleSaveViewConfig = (
    savedView: DatabaseViewConfig,
    setAsDefault: boolean
  ) => {
    const isEditing = Boolean(editingViewConfig);
    const nextViews = isEditing
      ? views.map((v) => (v.id === editingViewConfig!.id ? savedView : v))
      : [...views, savedView];

    const nextDefaultViewId = setAsDefault
      ? savedView.id
      : isEditing && doc.schema.defaultViewId === editingViewConfig!.id
        ? savedView.id
        : doc.schema.defaultViewId || nextViews[0].id;

    const nextSchema: DatabaseSchema = {
      ...doc.schema,
      defaultView: setAsDefault ? savedView.type : doc.schema.defaultView,
      defaultViewId: nextDefaultViewId,
      views: nextViews,
    };

    commitDoc({ ...doc, schema: nextSchema });
    setGroupByOverride(null);
    setSortsOverride(null);
    handleSelectTab(savedView.id);
    toast.success(isEditing ? "视图配置已更新" : `已创建视图「${savedView.name}」`);
  };

  const handleDeleteView = (viewId: string) => {
    if (views.length <= 1) return;
    const nextViews = views.filter((v) => v.id !== viewId);
    const nextDefaultId =
      doc.schema.defaultViewId === viewId
        ? nextViews[0].id
        : doc.schema.defaultViewId;
    commitDoc({
      ...doc,
      schema: {
        ...doc.schema,
        defaultViewId: nextDefaultId,
        views: nextViews,
      },
    });
    handleSelectTab(nextViews[0].id);
    toast.success("视图已删除");
  };

  const handlePersistSortsToActiveView = () => {
    if (!activeView) return;
    const updatedView: DatabaseViewConfig = {
      ...activeView,
      ...(effectiveSorts.length > 0 ? { sorts: effectiveSorts } : {}),
    };
    if (effectiveSorts.length === 0) {
      delete updatedView.sorts;
    }
    const nextViews = views.map((v) =>
      v.id === activeView.id ? updatedView : v
    );
    commitDoc({
      ...doc,
      schema: {
        ...doc.schema,
        views: nextViews,
      },
    });
    setSortsOverride(null);
    toast.success(`已将排序规则保存到视图「${activeView.name}」`);
  };

  const handlePersistToServer = async () => {
    if (!postId) return;
    setSaving(true);
    try {
      const md = serializeDatabaseToMarkdown(doc);
      const formData = new FormData();
      formData.append("id", String(postId));
      formData.append("content", md);
      const res = await fetch("/api/updatePost", {
        method: "POST",
        body: formData,
        headers: { accept: "application/json" },
      });
      if (!res.ok) {
        throw new Error("保存失败（请确认已登录后台）");
      }
      setIsDirty(false);
      toast.success("数据表已保存");
    } catch (err: any) {
      toast.error(err?.message || "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleInlineFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const firstTitle = (inlineFormValues[titleCol] || "").trim();
    if (!firstTitle) {
      toast.error(`请填写「${titleCol}」`);
      return;
    }
    const newRow: DatabaseRow = {
      _id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    for (const col of doc.schema.columns) {
      newRow[col.key] = inlineFormValues[col.key] ?? "";
    }
    commitDoc({ ...doc, rows: [...doc.rows, newRow] });
    setInlineFormValues({});
    toast.success("已添加到数据表");
  };

  const handleApplyMarkdown = () => {
    const parsed = parseMarkdownDatabase(markdownDraft);
    setDoc(parsed);
    setIsDirty(true);
    onContentChange?.(serializeDatabaseToMarkdown(parsed));
    toast.success("已从 Markdown 同步数据表");
  };

  const handleCopyMarkdownList = async () => {
    try {
      const md = exportDatabaseAsMarkdownList(doc);
      await navigator.clipboard?.writeText(md);
      toast.success("已复制为标准 Markdown 列表");
    } catch {
      toast.error("复制失败");
    }
  };

  // Multi-field sort builder helpers
  const updateSorts = (updater: (prev: DatabaseSortRule[]) => DatabaseSortRule[]) => {
    setSortsOverride(updater(effectiveSorts));
  };

  const handleAddSortRule = () => {
    const unused =
      doc.schema.columns.find(
        (c) => !effectiveSorts.some((s) => s.field === c.key)
      ) || doc.schema.columns[0];
    if (!unused) return;
    updateSorts((prev) => [...prev, { field: unused.key, order: "asc" }]);
  };

  const handleMoveSortRule = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= effectiveSorts.length) return;
    updateSorts((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const renderCell = (col: DatabaseColumn, row: DatabaseRow) => {
    const val = (row[col.key] || "").trim();
    if (!val) {
      return (
        <Text type="supporting" color="disabled">
          -
        </Text>
      );
    }

    if (col.type === "title") {
      const linkedHref = urlCol ? (row[urlCol] || "").trim() : "";
      if (linkedHref) {
        return isExternalUrl(linkedHref) || linkedHref.startsWith("chrome://") ? (
          <a
            href={linkedHref}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-primary)] hover:underline"
          >
            <span>{val}</span>
            <ExternalLink className="size-3 shrink-0 text-[var(--color-text-secondary)]" />
          </a>
        ) : (
          <NextLink
            href={linkedHref}
            className="font-medium text-[var(--color-text-primary)] hover:underline"
          >
            {val}
          </NextLink>
        );
      }
      return (
        <Text type="body" weight="medium">
          {val}
        </Text>
      );
    }

    if (col.type === "url") {
      return isExternalUrl(val) || val.startsWith("chrome://") ? (
        <a
          href={val}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:underline max-w-[220px] truncate"
        >
          <span className="truncate">{getHostname(val)}</span>
          <ExternalLink className="size-3 shrink-0" />
        </a>
      ) : (
        <NextLink
          href={val}
          className="text-xs font-mono text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:underline"
        >
          {val}
        </NextLink>
      );
    }

    if (col.type === "image") {
      return (
        <Card padding={0} width={56} variant="muted" className="overflow-hidden">
          <AspectRatio ratio={16 / 10} fit="cover">
            <img src={val} alt={row[titleCol] || ""} className="w-full h-full object-cover" />
          </AspectRatio>
        </Card>
      );
    }

    if (col.type === "select") {
      return <Badge variant="neutral" label={val} />;
    }

    if (col.type === "multi_select") {
      const parts = val
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean);
      return (
        <HStack gap={1} wrap="wrap">
          {parts.map((p) => (
            <Token key={p} size="sm" label={p} />
          ))}
        </HStack>
      );
    }

    if (col.type === "checkbox") {
      const checked = ["true", "yes", "✓", "是", "1"].includes(
        val.toLowerCase()
      );
      return checked ? (
        <Check className="size-4 text-[var(--color-text-primary)]" />
      ) : (
        <Text type="supporting" color="disabled">
          -
        </Text>
      );
    }

    if (col.type === "number" || col.type === "date") {
      return (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {val}
        </Text>
      );
    }

    return (
      <Text type="supporting" color="secondary" maxLines={2}>
        {val}
      </Text>
    );
  };

  const tableColumns = useMemo(() => {
    const base = doc.schema.columns.map((col) => ({
      key: col.key,
      header: col.key,
      ...(col.type === "title" ? { width: pixel(200) } : {}),
      ...(col.type === "url" ? { width: pixel(180) } : {}),
      ...(col.type === "text" ? { width: pixel(220) } : {}),
      ...(col.type === "checkbox" ? { width: pixel(72) } : {}),
      ...(col.type === "image" ? { width: pixel(84) } : {}),
      ...(col.type === "select" ? { width: pixel(120) } : {}),
      ...(col.type === "multi_select" ? { width: pixel(160) } : {}),
      ...(col.type === "date" || col.type === "number"
        ? { width: pixel(116) }
        : {}),
      renderCell: (row: DatabaseRow) => renderCell(col, row),
    }));

    if (isEditMode) {
      base.push({
        key: "__actions__",
        header: "操作",
        width: pixel(96),
        renderCell: (row: DatabaseRow) => (
          <HStack gap={1} vAlign="center">
            <IconButton
              size="sm"
              variant="ghost"
              label="编辑"
              icon={<Pencil className="size-3.5" />}
              onClick={() => {
                setEditingRow(row);
                setIsRecordDialogOpen(true);
              }}
            />
            <IconButton
              size="sm"
              variant="ghost"
              label="删除"
              icon={<Trash2 className="size-3.5" />}
              onClick={() => handleDeleteRecord(row._id)}
            />
          </HStack>
        ),
      });
    }

    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.schema.columns, isEditMode, urlCol, titleCol]);

  const activeLayout = activeView?.type;
  const isDataView =
    activeLayout === "gallery" ||
    activeLayout === "board" ||
    activeLayout === "table";

  const colOptions = useMemo(
    () => doc.schema.columns.map((c) => ({ value: c.key, label: c.key })),
    [doc.schema.columns]
  );

  const hasConfiguredCover = Boolean(
    coverImage?.src?.large ||
      coverImage?.src?.small ||
      coverImage?.dataURLs?.small ||
      (typeof coverImage === "string" && coverImage.length > 0)
  );

  const validTags = (tags || []).filter(
    (t): t is { id: number; name: string } => Boolean(t && t.id && t.name)
  );

  const formattedDate = updatedAt
    ? getDateString(
        updatedAt instanceof Date ? updatedAt : new Date(updatedAt)
      )
    : "";

  return (
    <VStack gap={5} width="100%" className="min-w-0">
      {/* Cover Banner + Editorial Header */}
      {(hasConfiguredCover || title || excerpt || postId) && (
        <VStack gap={4} width="100%" className="min-w-0">
          {hasConfiguredCover && (
            <VStack
              width="100%"
              className="overflow-hidden rounded-[var(--radius-container,16px)] max-h-[320px]"
            >
              <AspectRatio ratio={21 / 9} fit="cover">
                <CoverImage
                  src={coverImage}
                  alt={title || "数据表封面"}
                  width={1280}
                  height={548}
                  priority
                  className="h-full w-full object-cover"
                />
              </AspectRatio>
            </VStack>
          )}

          {(title || excerpt) && (
            <VStack gap={2} width="100%" className="min-w-0">
              {title && (
                <Heading level={1} type="display-2" textWrap="pretty">
                  {title}
                </Heading>
              )}
              {excerpt && (
                <Text
                  type="body"
                  color="secondary"
                  display="block"
                  textWrap="pretty"
                >
                  {excerpt}
                </Text>
              )}
            </VStack>
          )}

          {/* Meta & Action Row — wraps cleanly on mobile without squishing title */}
          <HStack
            justify="between"
            vAlign="center"
            wrap="wrap"
            gap={3}
            width="100%"
            className="min-w-0"
          >
            <HStack gap={2} vAlign="center" wrap="wrap">
              {category?.name && (
                <>
                  <Link
                    href={`/categories/${category.id}`}
                    type="supporting"
                    color="secondary"
                  >
                    {category.name}
                  </Link>
                  <Text type="supporting" color="disabled">
                    ·
                  </Text>
                </>
              )}
              {formattedDate && (
                <>
                  <Text
                    type="supporting"
                    color="secondary"
                    hasTabularNumbers
                  >
                    更新于 {formattedDate}
                  </Text>
                  <Text type="supporting" color="disabled">
                    ·
                  </Text>
                </>
              )}
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {processedRows.length} / {doc.rows.length} 条记录
              </Text>
              {!isEditMode && activeView && activeView.id !== defaultViewId && (
                <Token size="sm" label={activeView.name} />
              )}
            </HStack>

            <HStack gap={1.5} vAlign="center" wrap="wrap">
              {!isEditMode && (
                <Button
                  size="sm"
                  variant="ghost"
                  label="分享"
                  icon={<Share2 className="size-3.5" />}
                  onClick={handleShareView}
                />
              )}
              {canEdit && postId && !onContentChange && (
                <>
                  <Button
                    size="sm"
                    variant={isEditMode ? "primary" : "secondary"}
                    label={isEditMode ? "退出编辑" : "编辑数据"}
                    icon={<Pencil className="size-3.5" />}
                    onClick={() => {
                      setIsEditMode((prev) => {
                        const next = !prev;
                        if (!next && activeTabId === MARKDOWN_TAB_ID) {
                          setActiveTabId(defaultViewId);
                        }
                        return next;
                      });
                    }}
                  />
                  {isDirty && (
                    <Button
                      size="sm"
                      variant="primary"
                      label={saving ? "保存中…" : "保存更改"}
                      icon={<Save className="size-3.5" />}
                      isLoading={saving}
                      isDisabled={saving}
                      onClick={handlePersistToServer}
                    />
                  )}
                </>
              )}
            </HStack>
          </HStack>

          {validTags.length > 0 && (
            <HStack gap={1.5} wrap="wrap">
              {validTags.map((tag) => (
                <NextLink
                  key={tag.id}
                  href={`/tags/${tag.id}`}
                  className="no-underline"
                >
                  <Token size="sm" label={tag.name} />
                </NextLink>
              ))}
            </HStack>
          )}
        </VStack>
      )}

      {/* Multi-View Tab Bar: shown only in Edit Mode (readers see the single configured view) */}
      {isEditMode && (
        <VStack
          gap={2}
          width="100%"
          className="min-w-0 border-b border-[var(--color-border)] pb-2 sm:pb-0 sm:flex-row sm:items-center sm:justify-between"
        >
          <VStack className="min-w-0 flex-1 w-full">
            <TabList
              value={activeTabId}
              edge="outsetStart"
              onChange={handleSelectTab}
            >
              {views.map((v) => (
                <Tab
                  key={v.id}
                  value={v.id}
                  label={v.name}
                  icon={getViewIcon(v.type)}
                />
              ))}
              <Tab
                value={MARKDOWN_TAB_ID}
                label="Markdown"
                icon={<Code2 className="size-3.5" />}
              />
            </TabList>
          </VStack>

          <HStack gap={1.5} vAlign="center" wrap="wrap" className="shrink-0">
            <Button
              size="sm"
              variant="ghost"
              label="分享视图"
              icon={<Share2 className="size-3.5" />}
              onClick={handleShareView}
            />
            {activeView && (
              <Button
                size="sm"
                variant="secondary"
                label="视图设置"
                icon={<SlidersHorizontal className="size-3.5" />}
                onClick={() => {
                  setEditingViewConfig(activeView);
                  setIsViewDialogOpen(true);
                }}
              />
            )}
            <Button
              size="sm"
              variant="secondary"
              label="新建视图"
              icon={<Plus className="size-3.5" />}
              onClick={() => {
                setEditingViewConfig(null);
                setIsViewDialogOpen(true);
              }}
            />
          </HStack>
        </VStack>
      )}

      {/* Toolbar: Search + Group Filter + Multi-Field Sort + Edit Actions */}
      {isDataView && (
        <VStack gap={3} width="100%">
          <HStack
            justify="between"
            vAlign="center"
            wrap="wrap"
            gap={2}
            width="100%"
            className="min-w-0"
          >
            <div className="w-full sm:w-auto sm:min-w-[220px] sm:max-w-sm sm:flex-1">
              <TextInput
                type="search"
                label="搜索记录"
                isLabelHidden
                size="sm"
                startIcon="search"
                hasClear
                placeholder="搜索名称、描述、域名或分类…"
                value={search}
                onChange={(val) => setSearch(val)}
                width="100%"
              />
            </div>

            <HStack gap={2} vAlign="center" wrap="wrap">
              {groupValues.length > 0 && activeLayout !== "gallery" && (
                <Selector
                  label="按分组筛选"
                  isLabelHidden
                  size="sm"
                  width={136}
                  value={groupFilter}
                  onChange={(val) => setGroupFilter(val || "all")}
                  options={[
                    { value: "all", label: `全部${effectiveGroupBy}` },
                    ...groupValues.map((v) => ({ value: v, label: v })),
                  ]}
                />
              )}

              {activeLayout === "board" && doc.schema.columns.length > 1 && (
                <Selector
                  label="分组字段"
                  isLabelHidden
                  size="sm"
                  width={124}
                  value={effectiveGroupBy}
                  onChange={(val) => {
                    if (val) {
                      setGroupByOverride(val);
                      setGroupFilter("all");
                    }
                  }}
                  options={doc.schema.columns.map((c) => ({
                    value: c.key,
                    label: `按 ${c.key}`,
                  }))}
                />
              )}

              <Button
                size="sm"
                variant={
                  isSortPanelOpen || effectiveSorts.length > 0
                    ? "primary"
                    : "secondary"
                }
                label={
                  effectiveSorts.length > 0
                    ? `排序 (${effectiveSorts.length})`
                    : "排序"
                }
                icon={<ArrowUpDown className="size-3.5" />}
                onClick={() => setIsSortPanelOpen((v) => !v)}
              />

              {isEditMode && (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    label="字段设置"
                    icon={<Settings2 className="size-3.5" />}
                    onClick={() => setIsSchemaDialogOpen(true)}
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    label="新增记录"
                    icon={<Plus className="size-3.5" />}
                    onClick={() => {
                      setEditingRow(null);
                      setIsRecordDialogOpen(true);
                    }}
                  />
                </>
              )}
            </HStack>
          </HStack>

          {/* Active view filter indicator */}
          {activeView?.filters && activeView.filters.length > 0 && (
            <HStack gap={1.5} vAlign="center" wrap="wrap">
              <Filter className="size-3.5 text-[var(--color-text-secondary)]" />
              <Text type="supporting" color="secondary">
                视图筛选：
              </Text>
              {activeView.filters.map((f, idx) => (
                <Token
                  key={`vf-${idx}`}
                  size="sm"
                  label={`${f.field} ${
                    f.operator === "equals"
                      ? "="
                      : f.operator === "not_equals"
                        ? "≠"
                        : f.operator === "contains"
                          ? "包含"
                          : f.operator === "is_empty"
                            ? "为空"
                            : "非空"
                  }${f.value ? ` ${f.value}` : ""}`}
                />
              ))}
            </HStack>
          )}

          {/* Collapsible Multi-Field Sort Builder */}
          {isSortPanelOpen && (
            <Card variant="muted" padding={4} className="w-full">
              <VStack gap={3} width="100%">
                <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
                  <VStack gap={0.5}>
                    <Text type="label" weight="medium">
                      多字段组合排序
                    </Text>
                    <Text type="supporting" color="secondary">
                      按优先级依次排序，可添加多个字段并独立设置升序或降序
                    </Text>
                  </VStack>
                  <HStack gap={2} wrap="wrap">
                    <Button
                      size="sm"
                      variant="secondary"
                      label="添加排序字段"
                      icon={<Plus className="size-3.5" />}
                      onClick={handleAddSortRule}
                    />
                    {effectiveSorts.length > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        label="清空"
                        onClick={() => setSortsOverride([])}
                      />
                    )}
                    {isEditMode && sortsOverride !== null && activeView && (
                      <Button
                        size="sm"
                        variant="primary"
                        label="保存到当前视图"
                        onClick={handlePersistSortsToActiveView}
                      />
                    )}
                  </HStack>
                </HStack>

                {effectiveSorts.length === 0 ? (
                  <Text type="supporting" color="secondary">
                    当前按默认顺序显示，点击「添加排序字段」开始配置多字段排序。
                  </Text>
                ) : (
                  <VStack gap={2} width="100%">
                    {effectiveSorts.map((rule, idx) => (
                      <Card key={`live-sort-${idx}`} padding={3} className="w-full">
                        <HStack gap={2} vAlign="center" wrap="wrap" width="100%">
                          <Text
                            type="supporting"
                            color="secondary"
                            hasTabularNumbers
                            className="w-5 text-center shrink-0"
                          >
                            {idx + 1}.
                          </Text>
                          <div className="flex-1 min-w-[140px] max-w-xs">
                            <Selector
                              label="排序字段"
                              isLabelHidden
                              size="sm"
                              width="100%"
                              value={rule.field}
                              onChange={(val) => {
                                if (!val) return;
                                updateSorts((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, field: val } : item
                                  )
                                );
                              }}
                              options={colOptions}
                            />
                          </div>
                          <Selector
                            label="排序方向"
                            isLabelHidden
                            size="sm"
                            width={116}
                            value={rule.order}
                            onChange={(val) =>
                              updateSorts((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        order: (val === "desc"
                                          ? "desc"
                                          : "asc") as DatabaseSortOrder,
                                      }
                                    : item
                                )
                              )
                            }
                            options={[
                              { value: "asc", label: "升序 ↑" },
                              { value: "desc", label: "降序 ↓" },
                            ]}
                          />
                          <HStack gap={0.5} vAlign="center">
                            <IconButton
                              size="sm"
                              variant="ghost"
                              label="上移优先级"
                              isDisabled={idx === 0}
                              icon={<ArrowUp className="size-3.5" />}
                              onClick={() => handleMoveSortRule(idx, -1)}
                            />
                            <IconButton
                              size="sm"
                              variant="ghost"
                              label="下移优先级"
                              isDisabled={idx === effectiveSorts.length - 1}
                              icon={<ArrowDown className="size-3.5" />}
                              onClick={() => handleMoveSortRule(idx, 1)}
                            />
                            <IconButton
                              size="sm"
                              variant="ghost"
                              label="移除"
                              icon={<Trash2 className="size-3.5" />}
                              onClick={() =>
                                updateSorts((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                            />
                          </HStack>
                        </HStack>
                      </Card>
                    ))}
                  </VStack>
                )}
              </VStack>
            </Card>
          )}
        </VStack>
      )}

      {/* View 1: Gallery (Card) View */}
      {activeLayout === "gallery" && (
        <VStack gap={4} width="100%" className="min-w-0">
          {/* Quick Category Pills via Astryx OverflowList + DropdownMenu */}
          {groupValues.length > 0 && (() => {
            const pillItems = [
              { value: "all", label: `全部 (${viewFilteredRows.length})` },
              ...groupValues.map((v) => ({ value: v, label: v })),
            ];
            return (
              <VStack width="100%" className="min-w-0">
                <OverflowList
                  gap={1.5}
                  minVisibleItems={2}
                  overflowRenderer={(overflowItems) => {
                    const activeInOverflow = overflowItems.find(
                      ({ index }) => pillItems[index]?.value === groupFilter
                    );
                    const triggerLabel = activeInOverflow
                      ? `${pillItems[activeInOverflow.index].label} (+${overflowItems.length})`
                      : `更多 (+${overflowItems.length})`;
                    return (
                      <DropdownMenu
                        button={{
                          label: triggerLabel,
                          variant: activeInOverflow ? "primary" : "secondary",
                          size: "sm",
                        }}
                        items={overflowItems.map(({ index }) => {
                          const item = pillItems[index];
                          return {
                            label:
                              item.value === groupFilter
                                ? `✓ ${item.label}`
                                : item.label,
                            onClick: () =>
                              setGroupFilter((prev) =>
                                prev === item.value ? "all" : item.value
                              ),
                          };
                        })}
                      />
                    );
                  }}
                >
                  {pillItems.map((item) => (
                    <Button
                      key={item.value}
                      size="sm"
                      variant={
                        groupFilter === item.value
                          ? "primary"
                          : item.value === "all"
                            ? "secondary"
                            : "ghost"
                      }
                      label={item.label}
                      onClick={() =>
                        setGroupFilter((prev) =>
                          item.value === "all"
                            ? "all"
                            : prev === item.value
                              ? "all"
                              : item.value
                        )
                      }
                    />
                  ))}
                </OverflowList>
              </VStack>
            );
          })()}

          {processedRows.length === 0 ? (
            <EmptyState
              isCompact
              title="暂无匹配卡片"
              description="尝试清空搜索或切换分组筛选条件。"
              actions={
                search || groupFilter !== "all" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    label="重置筛选"
                    onClick={() => {
                      setSearch("");
                      setGroupFilter("all");
                    }}
                  />
                ) : undefined
              }
            />
          ) : (
            <Grid
              columns={{ minWidth: 268, max: 4 }}
              gap={4}
              width="100%"
              className="items-stretch"
            >
              {processedRows.map((row) => {
                const rowTitle = row[titleCol] || "未命名";
                const rowHref = urlCol ? (row[urlCol] || "").trim() : "";
                const rowImage = imageCol ? (row[imageCol] || "").trim() : "";
                const rowDesc = descCol ? (row[descCol] || "").trim() : "";
                const groupLabel = effectiveGroupBy
                  ? (row[effectiveGroupBy] || "").trim()
                  : "";
                const subTags = doc.schema.columns
                  .filter(
                    (c) =>
                      (c.type === "select" || c.type === "multi_select") &&
                      c.key !== effectiveGroupBy &&
                      (row[c.key] || "").trim()
                  )
                  .flatMap((c) =>
                    (row[c.key] || "")
                      .split(/[,，]/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  );
                const metaFields = doc.schema.columns.filter(
                  (c) =>
                    (c.type === "date" || c.type === "number") &&
                    (row[c.key] || "").trim()
                );

                const cardInner = (
                  <VStack gap={0} width="100%" className="h-full">
                    {rowImage && (
                      <AspectRatio ratio={16 / 9} fit="cover">
                        <img
                          src={rowImage}
                          alt={rowTitle}
                          className="w-full h-full object-cover"
                        />
                      </AspectRatio>
                    )}

                    <VStack
                      gap={3}
                      padding={4}
                      width="100%"
                      justify="between"
                      className="flex-1"
                    >
                      <VStack gap={2} width="100%">
                        {(groupLabel || subTags.length > 0 || rowHref) && (
                          <HStack
                            justify="between"
                            vAlign="center"
                            gap={2}
                            width="100%"
                          >
                            <HStack gap={1.5} wrap="wrap" vAlign="center">
                              {groupLabel && (
                                <Badge variant="neutral" label={groupLabel} />
                              )}
                              {subTags.slice(0, 2).map((t) => (
                                <Token key={t} size="sm" label={t} />
                              ))}
                            </HStack>
                            {rowHref && isExternalUrl(rowHref) && (
                              <ExternalLink className="size-3.5 shrink-0 text-[var(--color-text-secondary)]" />
                            )}
                          </HStack>
                        )}

                        <Text
                          type="body"
                          weight="semibold"
                          display="block"
                          maxLines={2}
                        >
                          {rowTitle}
                        </Text>

                        {rowDesc && (
                          <Text
                            type="supporting"
                            color="secondary"
                            display="block"
                            maxLines={2}
                          >
                            {rowDesc}
                          </Text>
                        )}
                      </VStack>

                      {(rowHref || metaFields.length > 0) && (
                        <VStack gap={2} width="100%" className="pt-2">
                          <Divider />
                          <HStack
                            justify="between"
                            vAlign="center"
                            gap={2}
                            width="100%"
                          >
                            {rowHref ? (
                              <Text
                                type="supporting"
                                color="secondary"
                                maxLines={1}
                                className="font-mono text-xs truncate min-w-0 flex-1"
                              >
                                {getHostname(rowHref)}
                              </Text>
                            ) : (
                              <HStack />
                            )}
                            {metaFields.length > 0 && (
                              <HStack gap={2} vAlign="center">
                                {metaFields.slice(0, 2).map((c) => (
                                  <Text
                                    key={c.key}
                                    type="supporting"
                                    color="secondary"
                                    hasTabularNumbers
                                  >
                                    {row[c.key]}
                                  </Text>
                                ))}
                              </HStack>
                            )}
                          </HStack>
                        </VStack>
                      )}
                    </VStack>
                  </VStack>
                );

                return (
                  <Card
                    key={row._id}
                    padding={0}
                    className="w-full h-full overflow-hidden flex flex-col transition-all hover:shadow-md hover:-translate-y-0.5"
                  >
                    {rowHref ? (
                      isExternalUrl(rowHref) ||
                      rowHref.startsWith("chrome://") ? (
                        <a
                          href={rowHref}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="flex flex-col flex-1 w-full no-underline text-inherit"
                        >
                          {cardInner}
                        </a>
                      ) : (
                        <NextLink
                          href={rowHref}
                          className="flex flex-col flex-1 w-full no-underline text-inherit"
                        >
                          {cardInner}
                        </NextLink>
                      )
                    ) : (
                      cardInner
                    )}

                    {isEditMode && (
                      <HStack
                        justify="end"
                        gap={1}
                        padding={2}
                        width="100%"
                        className="border-t border-[var(--color-border)] bg-[var(--color-background-muted)]/50"
                      >
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="编辑"
                          icon={<Pencil className="size-3.5" />}
                          onClick={() => {
                            setEditingRow(row);
                            setIsRecordDialogOpen(true);
                          }}
                        />
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="删除"
                          icon={<Trash2 className="size-3.5" />}
                          onClick={() => handleDeleteRecord(row._id)}
                        />
                      </HStack>
                    )}
                  </Card>
                );
              })}
            </Grid>
          )}
        </VStack>
      )}

      {/* View 2: Table View */}
      {activeLayout === "table" && (
        <Card padding={0} className="w-full overflow-hidden">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[680px]">
              <Table
                data={processedRows as Array<DatabaseRow & Record<string, unknown>>}
                columns={tableColumns as any}
                idKey="_id"
                density="balanced"
                dividers="rows"
                hasHover
                emptyState={
                  <EmptyState
                    isCompact
                    title="暂无匹配记录"
                    description="可调整搜索词，或点击「新增记录」添加一条数据。"
                  />
                }
              />
            </div>
          </div>
        </Card>
      )}

      {/* View 3: Board (Kanban) View */}
      {activeLayout === "board" && (
        <>
          {boardGroups.length === 0 ? (
            <EmptyState
              isCompact
              title="暂无匹配记录"
              description="试试清空筛选条件，或添加一条新记录。"
              actions={
                search || groupFilter !== "all" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    label="重置筛选"
                    onClick={() => {
                      setSearch("");
                      setGroupFilter("all");
                    }}
                  />
                ) : undefined
              }
            />
          ) : (
            <Grid
              columns={{ minWidth: 320, max: 3 }}
              gap={4}
              width="100%"
              className="items-start"
            >
              {boardGroups.map((group) => (
                <Card
                  key={group.name}
                  variant="muted"
                  padding={4}
                  className="w-full"
                >
                  <VStack gap={3} width="100%">
                    <HStack justify="between" vAlign="center" width="100%">
                      <HStack gap={2} vAlign="center">
                        <Heading level={2}>{group.name}</Heading>
                        <Text
                          type="supporting"
                          color="secondary"
                          hasTabularNumbers
                        >
                          {group.rows.length}
                        </Text>
                      </HStack>
                      {isEditMode && effectiveGroupBy && (
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label={`添加到「${group.name}」`}
                          tooltip={`添加到「${group.name}」`}
                          icon={<Plus className="size-3.5" />}
                          onClick={() => {
                            setEditingRow({
                              _id: "",
                              [effectiveGroupBy]:
                                group.name === "未分类" ? "" : group.name,
                            });
                            setIsRecordDialogOpen(true);
                          }}
                        />
                      )}
                    </HStack>

                    <VStack gap={2} width="100%">
                      {group.rows.map((row) => {
                        const rowTitle = row[titleCol] || "未命名";
                        const rowHref = urlCol ? (row[urlCol] || "").trim() : "";
                        const rowDesc = descCol ? (row[descCol] || "").trim() : "";
                        const extraBadges = doc.schema.columns
                          .filter(
                            (c) =>
                              (c.type === "select" ||
                                c.type === "multi_select") &&
                              c.key !== effectiveGroupBy &&
                              (row[c.key] || "").trim()
                          )
                          .flatMap((c) =>
                            (row[c.key] || "")
                              .split(/[,，]/)
                              .map((s) => s.trim())
                              .filter(Boolean)
                          );

                        const cardBody = (
                          <VStack gap={1.5} width="100%">
                            <HStack
                              justify="between"
                              vAlign="start"
                              gap={2}
                              width="100%"
                            >
                              <Text
                                type="body"
                                weight="medium"
                                display="block"
                                maxLines={1}
                                className="min-w-0 flex-1 truncate"
                              >
                                {rowTitle}
                              </Text>
                              {rowHref && isExternalUrl(rowHref) ? (
                                <ExternalLink className="size-3.5 shrink-0 mt-0.5 text-[var(--color-text-secondary)]" />
                              ) : null}
                            </HStack>

                            {(rowDesc || rowHref) && (
                              <Text
                                type="supporting"
                                color="secondary"
                                display="block"
                                maxLines={2}
                                className="w-full min-w-0"
                              >
                                {rowDesc || getHostname(rowHref)}
                              </Text>
                            )}

                            {extraBadges.length > 0 && (
                              <HStack gap={1} wrap="wrap">
                                {extraBadges.slice(0, 3).map((b) => (
                                  <Token key={b} size="sm" label={b} />
                                ))}
                              </HStack>
                            )}
                          </VStack>
                        );

                        return (
                          <Card
                            key={row._id}
                            padding={3}
                            className="w-full transition-shadow hover:shadow-sm"
                          >
                            <VStack gap={2} width="100%">
                              {rowHref ? (
                                isExternalUrl(rowHref) ||
                                rowHref.startsWith("chrome://") ? (
                                  <a
                                    href={rowHref}
                                    target="_blank"
                                    rel="noopener noreferrer nofollow"
                                    className="block w-full no-underline"
                                  >
                                    {cardBody}
                                  </a>
                                ) : (
                                  <NextLink
                                    href={rowHref}
                                    className="block w-full no-underline"
                                  >
                                    {cardBody}
                                  </NextLink>
                                )
                              ) : (
                                cardBody
                              )}

                              {isEditMode && (
                                <HStack
                                  justify="end"
                                  gap={1}
                                  width="100%"
                                  className="pt-1 border-t border-[var(--color-border)]"
                                >
                                  <IconButton
                                    size="sm"
                                    variant="ghost"
                                    label="编辑"
                                    icon={<Pencil className="size-3" />}
                                    onClick={() => {
                                      setEditingRow(row);
                                      setIsRecordDialogOpen(true);
                                    }}
                                  />
                                  <IconButton
                                    size="sm"
                                    variant="ghost"
                                    label="删除"
                                    icon={<Trash2 className="size-3" />}
                                    onClick={() => handleDeleteRecord(row._id)}
                                  />
                                </HStack>
                              )}
                            </VStack>
                          </Card>
                        );
                      })}
                    </VStack>
                  </VStack>
                </Card>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* View 4: Inline Form View */}
      {activeLayout === "form" && (
        <Card padding={6} maxWidth={640} className="w-full mx-auto">
          <form onSubmit={handleInlineFormSubmit} className="w-full">
            <VStack gap={4} width="100%">
              <VStack gap={0.5}>
                <Heading level={2}>快速录入记录</Heading>
                <Text type="supporting" color="secondary">
                  提交后立即写入当前数据表，随后可点击右上角「保存更改」持久化到服务器
                </Text>
              </VStack>
              <Divider />
              <RecordFormFields
                columns={doc.schema.columns}
                allRows={doc.rows}
                values={inlineFormValues}
                onChange={(key, val) =>
                  setInlineFormValues((prev) => ({ ...prev, [key]: val }))
                }
              />
              <HStack justify="end" gap={2} width="100%">
                <Button
                  variant="secondary"
                  label="重置"
                  onClick={() => setInlineFormValues({})}
                />
                <Button
                  type="submit"
                  variant="primary"
                  label="添加到数据表"
                  icon={<Plus className="size-4" />}
                />
              </HStack>
            </VStack>
          </form>
        </Card>
      )}

      {/* View 5: Pure Markdown Bidirectional View */}
      {activeTabId === MARKDOWN_TAB_ID && (
        <Card padding={5} className="w-full">
          <VStack gap={4} width="100%">
            <HStack
              justify="between"
              vAlign="center"
              wrap="wrap"
              gap={2}
              width="100%"
            >
              <VStack gap={0.5}>
                <Heading level={2}>标准 Markdown 数据源（GFM 表格）</Heading>
                <Text type="supporting" color="secondary">
                  纯标准 Markdown，可直接复制到任意 Markdown 编辑器渲染，也可反向解析回数据表
                </Text>
              </VStack>
              <HStack gap={2} wrap="wrap">
                <Button
                  size="sm"
                  variant="secondary"
                  label="复制为层级列表 MD"
                  icon={<Copy className="size-3.5" />}
                  onClick={handleCopyMarkdownList}
                />
                {isEditMode && (
                  <Button
                    size="sm"
                    variant="primary"
                    label="应用 Markdown"
                    onClick={handleApplyMarkdown}
                  />
                )}
              </HStack>
            </HStack>

            <TextArea
              label="Markdown 数据源"
              isLabelHidden
              rows={18}
              isReadOnly={!isEditMode}
              value={markdownDraft}
              onChange={(val) => setMarkdownDraft(val)}
              width="100%"
            />
          </VStack>
        </Card>
      )}

      {/* Dialogs */}
      <RecordFormDialog
        isOpen={isRecordDialogOpen}
        onOpenChange={setIsRecordDialogOpen}
        columns={doc.schema.columns}
        allRows={doc.rows}
        initialRow={editingRow}
        onSubmit={handleSaveRecord}
      />

      <SchemaDialog
        isOpen={isSchemaDialogOpen}
        onOpenChange={setIsSchemaDialogOpen}
        schema={doc.schema}
        onSave={handleSaveSchema}
      />

      <ViewConfigDialog
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        columns={doc.schema.columns}
        existingViews={views}
        initialView={editingViewConfig}
        isDefaultView={editingViewConfig?.id === defaultViewId}
        canDelete={views.length > 1}
        onSave={handleSaveViewConfig}
        onDelete={handleDeleteView}
      />
    </VStack>
  );
}
