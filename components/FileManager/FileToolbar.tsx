"use client";

import React from "react";
import {
  CheckSquare,
  FolderInput,
  LayoutGrid,
  List as ListIcon,
  Square,
  Trash2,
  Upload,
} from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@astryxdesign/core/ToggleButton";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (type: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  selectedCount: number;
  totalCountOnPage: number;
  isAllSelected: boolean;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onBatchMove: () => void;
  onBatchDelete: () => void;
  onOpenUpload: () => void;
}

const TYPE_FILTERS = [
  { key: "all", label: "全部" },
  { key: "image", label: "图片" },
  { key: "video", label: "视频" },
  { key: "audio", label: "音频" },
  { key: "document", label: "文档" },
  { key: "other", label: "其他" },
];

const SORT_OPTIONS = [
  { value: "createdAt_desc", label: "最新上传" },
  { value: "createdAt_asc", label: "最早上传" },
  { value: "size_desc", label: "文件从大到小" },
  { value: "size_asc", label: "文件从小到大" },
  { value: "displayName_asc", label: "名称 A → Z" },
  { value: "displayName_desc", label: "名称 Z → A" },
];

export function FileToolbar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  selectedCount,
  isAllSelected,
  onSelectAll,
  onClearSelection,
  onBatchMove,
  onBatchDelete,
  onOpenUpload,
}: Props) {
  return (
    <VStack gap={3} width="100%">
      {/* Row 1: Search, Sort, View Mode, Upload */}
      <HStack justify="between" vAlign="center" wrap="wrap" gap={3} width="100%">
        <div className="flex-1 min-w-[200px] max-w-md">
          <TextInput
            type="search"
            label="搜索文件"
            isLabelHidden
            size="sm"
            startIcon="search"
            hasClear
            placeholder="搜索文件名、原始显示名…"
            value={search}
            onChange={(val) => onSearchChange(val)}
            width="100%"
          />
        </div>

        <HStack gap={2} vAlign="center" wrap="wrap">
          <Selector
            label="排序方式"
            isLabelHidden
            size="sm"
            width={144}
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={(val) => {
              if (val) onSortChange(val);
            }}
          />

          <ToggleButtonGroup
            type="single"
            size="sm"
            label="视图模式"
            value={viewMode}
            onChange={(val) => {
              if (val === "grid" || val === "list") onViewModeChange(val);
            }}
          >
            <ToggleButton
              value="grid"
              label="网格"
              icon={<LayoutGrid className="size-3.5" />}
            />
            <ToggleButton
              value="list"
              label="列表"
              icon={<ListIcon className="size-3.5" />}
            />
          </ToggleButtonGroup>

          <Button
            size="sm"
            variant="primary"
            label="上传文件"
            icon={<Upload className="size-3.5" />}
            onClick={onOpenUpload}
          />
        </HStack>
      </HStack>

      {/* Row 2: Type Filter + Select All */}
      <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
        <ToggleButtonGroup
          type="single"
          size="sm"
          label="文件类型筛选"
          value={typeFilter}
          onChange={(val) => {
            onTypeFilterChange(typeof val === "string" && val ? val : "all");
          }}
        >
          {TYPE_FILTERS.map((f) => (
            <ToggleButton key={f.key} value={f.key} label={f.label} />
          ))}
        </ToggleButtonGroup>

        <Button
          size="sm"
          variant="ghost"
          label={isAllSelected ? "取消全选" : "全选本页"}
          icon={
            isAllSelected ? (
              <CheckSquare className="size-3.5" />
            ) : (
              <Square className="size-3.5" />
            )
          }
          onClick={onSelectAll}
        />
      </HStack>

      {/* Row 3: Batch Action Bar */}
      {selectedCount > 0 && (
        <Card variant="muted" padding={3}>
          <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
            <HStack gap={2} vAlign="center">
              <Badge variant="info" label={`已选中 ${selectedCount} 项`} />
              <Button
                size="sm"
                variant="ghost"
                label="取消选择"
                onClick={onClearSelection}
              />
            </HStack>
            <HStack gap={2} vAlign="center">
              <Button
                size="sm"
                variant="secondary"
                label="移动到分组"
                icon={<FolderInput className="size-3.5" />}
                onClick={onBatchMove}
              />
              <Button
                size="sm"
                variant="destructive"
                label="批量删除"
                icon={<Trash2 className="size-3.5" />}
                onClick={onBatchDelete}
              />
            </HStack>
          </HStack>
        </Card>
      )}
    </VStack>
  );
}
