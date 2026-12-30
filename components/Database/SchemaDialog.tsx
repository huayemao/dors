"use client";

import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import {
  DatabaseColumn,
  DatabaseColumnType,
  DatabaseSchema,
  DatabaseSortOrder,
} from "@/lib/isomorphic/database";

const COLUMN_TYPE_OPTIONS: { value: DatabaseColumnType; label: string }[] = [
  { value: "title", label: "标题" },
  { value: "text", label: "文本" },
  { value: "url", label: "链接" },
  { value: "image", label: "封面图" },
  { value: "select", label: "单选分组" },
  { value: "multi_select", label: "多选标签" },
  { value: "number", label: "数字" },
  { value: "checkbox", label: "复选框" },
  { value: "date", label: "日期" },
];

export function SchemaDialog({
  isOpen,
  onOpenChange,
  schema,
  onSave,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  schema: DatabaseSchema;
  onSave: (
    nextSchema: DatabaseSchema,
    renameMap: Record<string, string>
  ) => void;
}) {
  const [cols, setCols] = useState<
    Array<DatabaseColumn & { _origKey?: string }>
  >([]);
  const [defaultView, setDefaultView] =
    useState<DatabaseSchema["defaultView"]>("table");
  const [groupBy, setGroupBy] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<DatabaseSortOrder>("asc");
  const [newColKey, setNewColKey] = useState("");
  const [newColType, setNewColType] = useState<DatabaseColumnType>("text");

  useEffect(() => {
    if (!isOpen) return;
    setCols(schema.columns.map((c) => ({ ...c, _origKey: c.key })));
    setDefaultView(schema.defaultView || "table");
    setGroupBy(schema.groupBy || "");
    setSortBy(schema.sortBy || "");
    setSortOrder(schema.sortOrder === "desc" ? "desc" : "asc");
    setNewColKey("");
    setNewColType("text");
  }, [isOpen, schema]);

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= cols.length) return;
    setCols((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleAddColumn = () => {
    const key = newColKey.trim();
    if (!key) return;
    if (cols.some((c) => c.key === key)) return;
    setCols((prev) => [...prev, { key, type: newColType }]);
    setNewColKey("");
  };

  const handleSave = () => {
    const validCols = cols.filter((c) => c.key.trim().length > 0);
    if (validCols.length === 0) return;

    const renameMap: Record<string, string> = {};
    const finalCols: DatabaseColumn[] = validCols.map((c) => {
      const trimmed = c.key.trim();
      if (c._origKey && c._origKey !== trimmed) {
        renameMap[c._origKey] = trimmed;
      }
      return {
        key: trimmed,
        type: c.type,
        ...(c.options ? { options: c.options } : {}),
      };
    });

    const resolvedGroupBy =
      groupBy && finalCols.some((c) => c.key === groupBy)
        ? groupBy
        : finalCols.find((c) => c.type === "select")?.key;

    const mappedSortBy = sortBy ? renameMap[sortBy] || sortBy : "";
    const resolvedSortBy =
      mappedSortBy && finalCols.some((c) => c.key === mappedSortBy)
        ? mappedSortBy
        : undefined;

    const finalColKeys = new Set(finalCols.map((c) => c.key));
    const remapField = (key?: string): string | undefined => {
      if (!key) return undefined;
      const mapped = renameMap[key] || key;
      return finalColKeys.has(mapped) ? mapped : undefined;
    };

    const updatedViews = schema.views?.map((v) => ({
      ...v,
      ...(remapField(v.groupBy) ? { groupBy: remapField(v.groupBy) } : {}),
      ...(v.sorts
        ? {
            sorts: v.sorts
              .map((s) => ({
                field: remapField(s.field) || "",
                order: s.order,
              }))
              .filter((s) => Boolean(s.field)),
          }
        : {}),
      ...(v.filters
        ? {
            filters: v.filters
              .map((f) => ({
                ...f,
                field: remapField(f.field) || "",
              }))
              .filter((f) => Boolean(f.field)),
          }
        : {}),
    }));

    onSave(
      {
        version: 1,
        defaultView,
        ...(schema.defaultViewId ? { defaultViewId: schema.defaultViewId } : {}),
        ...(resolvedGroupBy ? { groupBy: resolvedGroupBy } : {}),
        ...(resolvedSortBy ? { sortBy: resolvedSortBy, sortOrder } : {}),
        ...(updatedViews && updatedViews.length > 0 ? { views: updatedViews } : {}),
        columns: finalCols,
      },
      renameMap
    );
    onOpenChange(false);
  };

  const groupByOptions = [
    { value: "", label: "不指定" },
    ...cols
      .filter((c) => c.key.trim())
      .map((c) => ({ value: c.key.trim(), label: c.key.trim() })),
  ];

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      purpose="form"
      width={620}
      maxHeight="85dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title="数据表结构设置"
          subtitle="自定义字段名称、类型、排序与默认视图（自动同步到 Markdown 表格列）"
          hasDivider
          onOpenChange={onOpenChange}
        />

        <VStack isScrollable gap={4} width="100%" className="min-h-0 flex-1 pr-1">
          {/* View & Grouping Defaults */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <Selector
              label="默认视图"
              width="100%"
              value={defaultView}
              onChange={(val) =>
                setDefaultView(
                  val === "gallery" || val === "board" || val === "form"
                    ? val
                    : "table"
                )
              }
              options={[
                { value: "gallery", label: "卡片画廊" },
                { value: "board", label: "分类看板" },
                { value: "table", label: "表格视图" },
                { value: "form", label: "表单录入" },
              ]}
            />
            <Selector
              label="看板分组字段"
              width="100%"
              value={groupBy}
              onChange={(val) => setGroupBy(val ?? "")}
              options={groupByOptions}
            />
            <Selector
              label="默认排序字段"
              width="100%"
              value={sortBy}
              onChange={(val) => setSortBy(val ?? "")}
              options={[
                { value: "", label: "默认顺序（不排序）" },
                ...cols
                  .filter((c) => c.key.trim())
                  .map((c) => ({ value: c.key.trim(), label: c.key.trim() })),
              ]}
            />
            <Selector
              label="默认排序方向"
              width="100%"
              isDisabled={!sortBy}
              value={sortOrder}
              onChange={(val) =>
                setSortOrder(val === "desc" ? "desc" : "asc")
              }
              options={[
                { value: "asc", label: "升序（A → Z / 小 → 大）" },
                { value: "desc", label: "降序（Z → A / 大 → 小）" },
              ]}
            />
          </div>

          <Divider />

          {/* Existing Columns */}
          <VStack gap={2} width="100%">
            <Text type="label" color="secondary">
              字段列表（{cols.length}）
            </Text>
            {cols.map((col, idx) => (
              <Card key={`${col._origKey || "new"}-${idx}`} padding={3} className="w-full">
                <HStack gap={2} vAlign="center" wrap="wrap" width="100%">
                  <div className="flex-1 min-w-[140px]">
                    <TextInput
                      label="字段名"
                      isLabelHidden
                      size="sm"
                      value={col.key}
                      onChange={(val) =>
                        setCols((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, key: val } : item
                          )
                        )
                      }
                      width="100%"
                    />
                  </div>
                  <Selector
                    label="类型"
                    isLabelHidden
                    size="sm"
                    width={120}
                    value={col.type}
                    onChange={(val) => {
                      if (!val) return;
                      setCols((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, type: val as DatabaseColumnType }
                            : item
                        )
                      );
                    }}
                    options={COLUMN_TYPE_OPTIONS}
                  />
                  <HStack gap={0.5} vAlign="center">
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label="上移"
                      isDisabled={idx === 0}
                      icon={<ArrowUp className="size-3.5" />}
                      onClick={() => handleMove(idx, -1)}
                    />
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label="下移"
                      isDisabled={idx === cols.length - 1}
                      icon={<ArrowDown className="size-3.5" />}
                      onClick={() => handleMove(idx, 1)}
                    />
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label="删除字段"
                      isDisabled={cols.length <= 1}
                      icon={<Trash2 className="size-3.5" />}
                      onClick={() =>
                        setCols((prev) => prev.filter((_, i) => i !== idx))
                      }
                    />
                  </HStack>
                </HStack>
              </Card>
            ))}
          </VStack>

          {/* Add New Column */}
          <Card variant="muted" padding={3} className="w-full">
            <HStack gap={2} vAlign="end" wrap="wrap" width="100%">
              <div className="flex-1 min-w-[140px]">
                <TextInput
                  label="新增字段"
                  size="sm"
                  placeholder="例如：子分类、评分、备注"
                  value={newColKey}
                  onChange={(val) => setNewColKey(val)}
                  onEnter={handleAddColumn}
                  width="100%"
                />
              </div>
              <Selector
                label="字段类型"
                size="sm"
                width={120}
                value={newColType}
                onChange={(val) => {
                  if (val) setNewColType(val as DatabaseColumnType);
                }}
                options={COLUMN_TYPE_OPTIONS}
              />
              <Button
                size="sm"
                variant="secondary"
                label="添加"
                icon={<Plus className="size-3.5" />}
                onClick={handleAddColumn}
              />
            </HStack>
          </Card>
        </VStack>

        <HStack justify="end" gap={2} width="100%">
          <Button
            variant="secondary"
            label="取消"
            onClick={() => onOpenChange(false)}
          />
          <Button variant="primary" label="应用结构" onClick={handleSave} />
        </HStack>
      </VStack>
    </Dialog>
  );
}
