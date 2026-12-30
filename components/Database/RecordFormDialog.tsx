"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { Tokenizer } from "@astryxdesign/core/Tokenizer";
import {
  DatabaseColumn,
  DatabaseRow,
  getDistinctValues,
} from "@/lib/isomorphic/database";

export function RecordFormFields({
  columns,
  allRows,
  values,
  onChange,
}: {
  columns: DatabaseColumn[];
  allRows: DatabaseRow[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
}) {
  return (
    <VStack gap={4} width="100%">
      {columns.map((col) => {
        const val = values[col.key] ?? "";

        if (col.type === "checkbox") {
          const checked = ["true", "yes", "✓", "是", "1"].includes(
            val.trim().toLowerCase()
          );
          return (
            <label
              key={col.key}
              className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)] cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) =>
                  onChange(col.key, e.target.checked ? "✓" : "")
                }
              />
              <span>{col.key}</span>
            </label>
          );
        }

        if (col.type === "select" || col.type === "multi_select") {
          const isSingle = col.type === "select";
          const selectedValues = isSingle
            ? val.trim()
              ? [val.trim()]
              : []
            : Array.from(
                new Set(
                  val
                    .split(/[,，]/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              );

          const allOptionNames = Array.from(
            new Set([
              ...(col.options || []),
              ...getDistinctValues(allRows, col.key),
              ...selectedValues,
            ])
          ).filter(Boolean);

          const allItems = allOptionNames.map((name) => ({
            id: name,
            label: name,
          }));
          const selectedItems = selectedValues.map((name) => ({
            id: name,
            label: name,
          }));

          const searchSource = {
            search: (query: string) => {
              const q = query.trim().toLowerCase();
              if (!q) return allItems;
              return allItems.filter((item) =>
                item.label.toLowerCase().includes(q)
              );
            },
            bootstrap: () => allItems.slice(0, 20),
          };

          return (
            <Tokenizer
              key={col.key}
              label={col.key}
              placeholder={
                isSingle
                  ? "输入筛选或新建选项（单选）…"
                  : "输入筛选或新建标签（多选）…"
              }
              hasEntriesOnFocus
              hasCreate
              hasClear
              maxEntries={isSingle ? 1 : undefined}
              width="100%"
              searchSource={searchSource}
              value={selectedItems}
              onChange={(nextItems) => {
                const cleaned = Array.from(
                  new Set(
                    nextItems
                      .map((item) => item.label.trim())
                      .filter(Boolean)
                  )
                );
                if (isSingle) {
                  onChange(col.key, cleaned[cleaned.length - 1] || "");
                } else {
                  onChange(col.key, cleaned.join(", "));
                }
              }}
            />
          );
        }

        if (col.type === "url" || col.type === "image") {
          return (
            <TextInput
              key={col.key}
              type="url"
              label={col.key}
              placeholder={
                col.type === "image"
                  ? "封面图片 URL（例如 https://... 或 /img/...）"
                  : "https://... 或 /path"
              }
              value={val}
              onChange={(next) => onChange(col.key, next)}
              width="100%"
            />
          );
        }

        if (col.type === "date") {
          return (
            <VStack key={col.key} gap={1} width="100%">
              <Text type="label">{col.key}</Text>
              <input
                type="date"
                value={val}
                onChange={(e) => onChange(col.key, e.target.value)}
                className="w-full rounded-[var(--radius-element,8px)] border border-[var(--color-border)] bg-[var(--color-background-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)]"
              />
            </VStack>
          );
        }

        if (col.type === "number") {
          return (
            <TextInput
              key={col.key}
              type="text"
              inputMode="decimal"
              label={col.key}
              placeholder="输入数字"
              value={val}
              onChange={(next) => onChange(col.key, next)}
              width="100%"
            />
          );
        }

        if (col.type === "text") {
          return (
            <TextArea
              key={col.key}
              label={col.key}
              rows={2}
              placeholder={`输入${col.key}`}
              value={val}
              onChange={(next) => onChange(col.key, next)}
              width="100%"
            />
          );
        }

        return (
          <TextInput
            key={col.key}
            label={col.key}
            isRequired={col.type === "title"}
            placeholder={`输入${col.key}`}
            value={val}
            onChange={(next) => onChange(col.key, next)}
            width="100%"
          />
        );
      })}
    </VStack>
  );
}

export function RecordFormDialog({
  isOpen,
  onOpenChange,
  columns,
  allRows,
  initialRow,
  onSubmit,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  columns: DatabaseColumn[];
  allRows: DatabaseRow[];
  initialRow: DatabaseRow | null;
  onSubmit: (row: DatabaseRow) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    const next: Record<string, string> = {};
    for (const col of columns) {
      next[col.key] = initialRow?.[col.key] ?? "";
    }
    setValues(next);
  }, [isOpen, initialRow, columns]);

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    const row: DatabaseRow = {
      _id: initialRow?._id || `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    for (const col of columns) {
      row[col.key] = values[col.key] ?? "";
    }
    onSubmit(row);
    onOpenChange(false);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      purpose="form"
      width={560}
      maxHeight="85dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title={initialRow?._id ? "编辑记录" : "新增记录"}
          hasDivider
          onOpenChange={onOpenChange}
        />

        <VStack isScrollable width="100%" className="min-h-0 flex-1 pr-1">
          <form id="db-record-form" onSubmit={handleSave} className="w-full">
            <RecordFormFields
              columns={columns}
              allRows={allRows}
              values={values}
              onChange={(key, val) =>
                setValues((prev) => ({ ...prev, [key]: val }))
              }
            />
          </form>
        </VStack>

        <HStack justify="end" gap={2} width="100%">
          <Button
            variant="secondary"
            label="取消"
            onClick={() => onOpenChange(false)}
          />
          <Button
            type="submit"
            form="db-record-form"
            variant="primary"
            label="确定"
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
