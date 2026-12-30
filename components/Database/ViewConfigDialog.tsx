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
  DatabaseFilterOperator,
  DatabaseFilterRule,
  DatabaseSortOrder,
  DatabaseSortRule,
  DatabaseViewConfig,
  DatabaseViewLayout,
  makeViewSlug,
} from "@/lib/isomorphic/database";

const LAYOUT_OPTIONS: { value: DatabaseViewLayout; label: string }[] = [
  { value: "gallery", label: "卡片画廊" },
  { value: "board", label: "分类看板" },
  { value: "table", label: "表格视图" },
  { value: "form", label: "表单录入" },
];

const FILTER_OPERATOR_OPTIONS: {
  value: DatabaseFilterOperator;
  label: string;
}[] = [
  { value: "equals", label: "等于" },
  { value: "not_equals", label: "不等于" },
  { value: "contains", label: "包含" },
  { value: "is_not_empty", label: "非空" },
  { value: "is_empty", label: "为空" },
];

export function ViewConfigDialog({
  isOpen,
  onOpenChange,
  columns,
  existingViews,
  initialView,
  isDefaultView,
  canDelete,
  onSave,
  onDelete,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  columns: DatabaseColumn[];
  existingViews: DatabaseViewConfig[];
  /** Null when creating a new custom view */
  initialView: DatabaseViewConfig | null;
  isDefaultView: boolean;
  canDelete: boolean;
  onSave: (view: DatabaseViewConfig, setAsDefault: boolean) => void;
  onDelete?: (viewId: string) => void;
}) {
  const [name, setName] = useState("");
  const [viewId, setViewId] = useState("");
  const [layout, setLayout] = useState<DatabaseViewLayout>("gallery");
  const [groupBy, setGroupBy] = useState("");
  const [sorts, setSorts] = useState<DatabaseSortRule[]>([]);
  const [filters, setFilters] = useState<DatabaseFilterRule[]>([]);
  const [setAsDefault, setSetAsDefault] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialView) {
      setName(initialView.name);
      setViewId(initialView.id);
      setLayout(initialView.type);
      setGroupBy(initialView.groupBy || "");
      setSorts(initialView.sorts ? initialView.sorts.map((s) => ({ ...s })) : []);
      setFilters(
        initialView.filters ? initialView.filters.map((f) => ({ ...f })) : []
      );
      setSetAsDefault(isDefaultView);
    } else {
      const defaultName = `自定义视图 ${existingViews.length + 1}`;
      setName(defaultName);
      setViewId(
        makeViewSlug(
          defaultName,
          existingViews.map((v) => v.id)
        )
      );
      setLayout("gallery");
      setGroupBy(columns.find((c) => c.type === "select")?.key || "");
      setSorts([]);
      setFilters([]);
      setSetAsDefault(false);
    }
  }, [isOpen, initialView, isDefaultView, existingViews, columns]);

  const colOptions = columns.map((c) => ({ value: c.key, label: c.key }));

  const handleAddSort = () => {
    const unused =
      columns.find((c) => !sorts.some((s) => s.field === c.key)) || columns[0];
    if (!unused) return;
    setSorts((prev) => [...prev, { field: unused.key, order: "asc" }]);
  };

  const handleMoveSort = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sorts.length) return;
    setSorts((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleAddFilter = () => {
    const first = columns.find((c) => c.type === "select") || columns[0];
    if (!first) return;
    setFilters((prev) => [
      ...prev,
      { field: first.key, operator: "equals", value: "" },
    ]);
  };

  const handleSubmit = () => {
    const trimmedName = name.trim() || "未命名视图";
    const otherIds = existingViews
      .filter((v) => v.id !== initialView?.id)
      .map((v) => v.id);
    const cleanId = makeViewSlug(viewId.trim() || trimmedName, otherIds);

    const cleanSorts = sorts.filter((s) =>
      columns.some((c) => c.key === s.field)
    );
    const cleanFilters = filters.filter((f) =>
      columns.some((c) => c.key === f.field)
    );

    onSave(
      {
        id: cleanId,
        name: trimmedName,
        type: layout,
        ...(groupBy && columns.some((c) => c.key === groupBy)
          ? { groupBy }
          : {}),
        ...(cleanSorts.length > 0 ? { sorts: cleanSorts } : {}),
        ...(cleanFilters.length > 0 ? { filters: cleanFilters } : {}),
      },
      setAsDefault
    );
    onOpenChange(false);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      purpose="form"
      width={660}
      maxHeight="86dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title={initialView ? `配置视图「${initialView.name}」` : "新建自定义视图"}
          subtitle="每个视图可独立设置展示形态、分组、多字段组合排序与筛选条件，并支持独立链接分享"
          hasDivider
          onOpenChange={onOpenChange}
        />

        <VStack isScrollable gap={4} width="100%" className="min-h-0 flex-1 pr-1">
          {/* Basic View Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <TextInput
              label="视图名称"
              placeholder="例如：常用开发工具、全部卡片"
              value={name}
              onChange={(val) => {
                setName(val);
                if (!initialView) {
                  setViewId(
                    makeViewSlug(
                      val,
                      existingViews.map((v) => v.id)
                    )
                  );
                }
              }}
              width="100%"
            />
            <TextInput
              label="分享链接标识 (?view=)"
              placeholder="例如：dev-tools"
              value={viewId}
              onChange={(val) => setViewId(val)}
              width="100%"
            />
            <Selector
              label="布局形态"
              width="100%"
              value={layout}
              onChange={(val) => {
                if (
                  val === "gallery" ||
                  val === "board" ||
                  val === "table" ||
                  val === "form"
                ) {
                  setLayout(val);
                }
              }}
              options={LAYOUT_OPTIONS}
            />
            <Selector
              label="分组字段（看板/画廊筛选）"
              width="100%"
              value={groupBy}
              onChange={(val) => setGroupBy(val ?? "")}
              options={[
                { value: "", label: "不分组" },
                ...colOptions,
              ]}
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={setAsDefault}
              onChange={(e) => setSetAsDefault(e.target.checked)}
            />
            <span>设为打开本页时的默认视图</span>
          </label>

          <Divider />

          {/* Multi-field Sorting */}
          <VStack gap={3} width="100%">
            <HStack justify="between" vAlign="center" width="100%">
              <VStack gap={0.5}>
                <Text type="label" weight="medium">
                  多字段排序规则（{sorts.length}）
                </Text>
                <Text type="supporting" color="secondary">
                  按从上到下的优先级依次排序，可随时调整优先级或升/降序
                </Text>
              </VStack>
              <Button
                size="sm"
                variant="secondary"
                label="添加排序条件"
                icon={<Plus className="size-3.5" />}
                onClick={handleAddSort}
              />
            </HStack>

            {sorts.length === 0 ? (
              <Card variant="muted" padding={3} className="w-full">
                <Text type="supporting" color="secondary">
                  未配置排序条件，将按 Markdown 表格中的原始顺序显示。
                </Text>
              </Card>
            ) : (
              <VStack gap={2} width="100%">
                {sorts.map((rule, idx) => (
                  <Card key={`sort-${idx}`} padding={3} className="w-full">
                    <HStack gap={2} vAlign="center" wrap="wrap" width="100%">
                      <Text
                        type="supporting"
                        color="secondary"
                        hasTabularNumbers
                        className="w-5 text-center shrink-0"
                      >
                        {idx + 1}.
                      </Text>
                      <div className="flex-1 min-w-[140px]">
                        <Selector
                          label="排序字段"
                          isLabelHidden
                          size="sm"
                          width="100%"
                          value={rule.field}
                          onChange={(val) => {
                            if (!val) return;
                            setSorts((prev) =>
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
                        width={120}
                        value={rule.order}
                        onChange={(val) =>
                          setSorts((prev) =>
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
                          label="提高优先级"
                          isDisabled={idx === 0}
                          icon={<ArrowUp className="size-3.5" />}
                          onClick={() => handleMoveSort(idx, -1)}
                        />
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="降低优先级"
                          isDisabled={idx === sorts.length - 1}
                          icon={<ArrowDown className="size-3.5" />}
                          onClick={() => handleMoveSort(idx, 1)}
                        />
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="删除排序条件"
                          icon={<Trash2 className="size-3.5" />}
                          onClick={() =>
                            setSorts((prev) => prev.filter((_, i) => i !== idx))
                          }
                        />
                      </HStack>
                    </HStack>
                  </Card>
                ))}
              </VStack>
            )}
          </VStack>

          <Divider />

          {/* Multi-condition View Filters */}
          <VStack gap={3} width="100%">
            <HStack justify="between" vAlign="center" width="100%">
              <VStack gap={0.5}>
                <Text type="label" weight="medium">
                  视图固定筛选条件（{filters.length}）
                </Text>
                <Text type="supporting" color="secondary">
                  满足全部条件的记录才会在该视图中展示（可用于创建专题子视图并分享）
                </Text>
              </VStack>
              <Button
                size="sm"
                variant="secondary"
                label="添加筛选条件"
                icon={<Plus className="size-3.5" />}
                onClick={handleAddFilter}
              />
            </HStack>

            {filters.length === 0 ? (
              <Card variant="muted" padding={3} className="w-full">
                <Text type="supporting" color="secondary">
                  未配置固定筛选条件，展示全部记录。
                </Text>
              </Card>
            ) : (
              <VStack gap={2} width="100%">
                {filters.map((rule, idx) => {
                  const needsValue =
                    rule.operator !== "is_empty" &&
                    rule.operator !== "is_not_empty";
                  return (
                    <Card key={`filter-${idx}`} padding={3} className="w-full">
                      <HStack gap={2} vAlign="center" wrap="wrap" width="100%">
                        <Selector
                          label="筛选字段"
                          isLabelHidden
                          size="sm"
                          width={130}
                          value={rule.field}
                          onChange={(val) => {
                            if (!val) return;
                            setFilters((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, field: val } : item
                              )
                            );
                          }}
                          options={colOptions}
                        />
                        <Selector
                          label="运算符"
                          isLabelHidden
                          size="sm"
                          width={108}
                          value={rule.operator}
                          onChange={(val) => {
                            if (!val) return;
                            setFilters((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      operator: val as DatabaseFilterOperator,
                                    }
                                  : item
                              )
                            );
                          }}
                          options={FILTER_OPERATOR_OPTIONS}
                        />
                        {needsValue && (
                          <div className="flex-1 min-w-[140px]">
                            <TextInput
                              label="匹配值"
                              isLabelHidden
                              size="sm"
                              placeholder="输入匹配内容…"
                              value={rule.value || ""}
                              onChange={(val) =>
                                setFilters((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, value: val } : item
                                  )
                                )
                              }
                              width="100%"
                            />
                          </div>
                        )}
                        <IconButton
                          size="sm"
                          variant="ghost"
                          label="删除筛选条件"
                          icon={<Trash2 className="size-3.5" />}
                          onClick={() =>
                            setFilters((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        />
                      </HStack>
                    </Card>
                  );
                })}
              </VStack>
            )}
          </VStack>
        </VStack>

        <HStack justify="between" vAlign="center" width="100%">
          {initialView && canDelete && onDelete ? (
            <Button
              variant="ghost"
              label="删除此视图"
              icon={<Trash2 className="size-3.5" />}
              onClick={() => {
                onDelete(initialView.id);
                onOpenChange(false);
              }}
            />
          ) : (
            <HStack />
          )}

          <HStack gap={2}>
            <Button
              variant="secondary"
              label="取消"
              onClick={() => onOpenChange(false)}
            />
            <Button
              variant="primary"
              label={initialView ? "保存视图配置" : "创建视图"}
              onClick={handleSubmit}
            />
          </HStack>
        </HStack>
      </VStack>
    </Dialog>
  );
}
