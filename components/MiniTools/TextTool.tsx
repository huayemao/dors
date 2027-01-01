"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy, Download, RotateCcw } from "lucide-react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { Divider } from "@astryxdesign/core/Divider";

type PresetName =
  | "image-md"
  | "lines-to-json"
  | "dedupe"
  | "trim-empty"
  | "upper"
  | "lower"
  | "url-encode"
  | "url-decode"
  | "base64-encode"
  | "base64-decode";

export type ToolControlOption = {
  label: string;
  value: string;
};

export type ToolControl = {
  name: string;
  label: string;
  type: "select" | "number" | "checkbox" | "text";
  defaultValue?: string | number | boolean;
  options?: ToolControlOption[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
};

const PRESETS: Record<PresetName, (input: string) => string> = {
  "image-md": (input) =>
    input
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean)
      .map((url) => `![](${url})`)
      .join("\n"),
  "lines-to-json": (input) =>
    JSON.stringify(
      input
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      null,
      2
    ),
  dedupe: (input) =>
    Array.from(
      new Set(
        input
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
      )
    ).join("\n"),
  "trim-empty": (input) =>
    input
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .join("\n"),
  upper: (input) => input.toUpperCase(),
  lower: (input) => input.toLowerCase(),
  "url-encode": (input) => encodeURIComponent(input),
  "url-decode": (input) => decodeURIComponent(input),
  "base64-encode": (input) =>
    typeof window !== "undefined"
      ? btoa(unescape(encodeURIComponent(input)))
      : "",
  "base64-decode": (input) =>
    typeof window !== "undefined"
      ? decodeURIComponent(escape(atob(input)))
      : "",
};

type Props = {
  title?: string;
  inputLabel?: string;
  outputLabel?: string;
  placeholder?: string;
  defaultValue?: string;
  rows?: number;
  preset?: PresetName;
  transform?: string;
  downloadFilename?: string;
  controls?: ToolControl[];
};

function getInitialControlValues(controls?: ToolControl[]) {
  const initial: Record<string, string | number | boolean> = {};
  if (!controls) return initial;
  for (const c of controls) {
    if (c.defaultValue !== undefined) {
      initial[c.name] = c.defaultValue;
    } else if (c.type === "checkbox") {
      initial[c.name] = false;
    } else if (c.type === "select" && c.options?.length) {
      initial[c.name] = c.options[0].value;
    } else if (c.type === "number") {
      initial[c.name] = 0;
    } else {
      initial[c.name] = "";
    }
  }
  return initial;
}

export function TextTool({
  title,
  inputLabel = "输入",
  outputLabel = "输出结果",
  placeholder = "在此粘贴或输入内容…",
  defaultValue = "",
  rows = 10,
  preset,
  transform,
  downloadFilename,
  controls,
}: Props) {
  const [input, setInput] = useState(defaultValue);
  const [copied, setCopied] = useState(false);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => getInitialControlValues(controls));

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const setControlValue = (
    name: string,
    value: string | number | boolean
  ) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      if (preset && PRESETS[preset]) {
        return { output: PRESETS[preset](input), error: "" };
      }
      if (transform) {
        // eslint-disable-next-line no-new-func
        const fn = new Function(
          "input",
          "values",
          `return (${transform})(input, values);`
        );
        return { output: String(fn(input, values) ?? ""), error: "" };
      }
      return { output: input, error: "" };
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [input, preset, transform, values]);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard?.writeText(output);
      setCopied(true);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadFilename || "output.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const lineCount = input ? input.split(/\r?\n/).length : 0;
  const outLineCount = output ? output.split(/\r?\n/).length : 0;

  return (
    <Card
      padding={0}
      className="not-prose my-6 w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-background-surface)] shadow-sm"
    >
      <VStack gap={0} width="100%">
        {/* Optional Workbench Header & Controls */}
        {(title || (controls && controls.length > 0)) && (
          <>
            <VStack
              gap={3}
              padding={4}
              width="100%"
              className="bg-[var(--color-background-surface)]"
            >
              {title && (
                <Text type="body" weight="semibold">
                  {title}
                </Text>
              )}

              {controls && controls.length > 0 && (
                <HStack gap={4} vAlign="end" wrap="wrap" width="100%">
                  {controls.map((control) => {
                    const val = values[control.name];
                    if (control.type === "select") {
                      return (
                        <Selector
                          key={control.name}
                          label={control.label}
                          size="sm"
                          width={168}
                          value={String(val ?? "")}
                          onChange={(next) => {
                            if (next !== null) {
                              setControlValue(control.name, next);
                            }
                          }}
                          options={(control.options || []).map((opt) => ({
                            value: opt.value,
                            label: opt.label,
                          }))}
                        />
                      );
                    }
                    if (control.type === "number") {
                      return (
                        <TextInput
                          key={control.name}
                          label={control.label}
                          size="sm"
                          width={112}
                          inputMode="decimal"
                          value={String(val ?? 0)}
                          onChange={(next) =>
                            setControlValue(control.name, Number(next) || 0)
                          }
                        />
                      );
                    }
                    if (control.type === "checkbox") {
                      return (
                        <Switch
                          key={control.name}
                          size="sm"
                          label={control.label}
                          value={Boolean(val)}
                          onChange={(checked) =>
                            setControlValue(control.name, checked)
                          }
                        />
                      );
                    }
                    return (
                      <TextInput
                        key={control.name}
                        label={control.label}
                        size="sm"
                        width={180}
                        placeholder={control.placeholder}
                        value={String(val ?? "")}
                        onChange={(next) =>
                          setControlValue(control.name, next)
                        }
                      />
                    );
                  })}
                </HStack>
              )}
            </VStack>
            <Divider />
          </>
        )}

        {/* Dual-Pane Product Workbench (Side-by-side on desktop, stacked on mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)] w-full">
          {/* Left Pane: Input */}
          <VStack gap={0} width="100%" className="min-w-0">
            <HStack
              justify="between"
              vAlign="center"
              gap={2}
              paddingInline={4}
              paddingBlock={2}
              width="100%"
              className="border-b border-[var(--color-border)] bg-[var(--color-background-surface)]"
            >
              <Text type="label" weight="semibold">
                {inputLabel}
              </Text>
              <HStack gap={2} vAlign="center">
                <Text
                  type="supporting"
                  color="secondary"
                  hasTabularNumbers
                >
                  {lineCount} 行 · {input.length} 字
                </Text>
                {input && (
                  <IconButton
                    size="sm"
                    variant="ghost"
                    label="清空输入"
                    tooltip="清空"
                    icon={<RotateCcw className="size-3.5" />}
                    onClick={() => setInput("")}
                  />
                )}
              </HStack>
            </HStack>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={rows}
              placeholder={placeholder}
              className="w-full flex-1 min-h-[240px] resize-y border-0 bg-transparent p-4 font-mono text-sm leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:ring-0"
            />
          </VStack>

          {/* Right Pane: Output */}
          <VStack
            gap={0}
            width="100%"
            className="min-w-0 bg-[var(--color-background-muted)]/40"
          >
            <HStack
              justify="between"
              vAlign="center"
              gap={2}
              paddingInline={4}
              paddingBlock={2}
              width="100%"
              className="border-b border-[var(--color-border)] bg-[var(--color-background-surface)]"
            >
              <Text type="label" weight="semibold">
                {outputLabel}
              </Text>
              <HStack gap={1.5} vAlign="center">
                <Text
                  type="supporting"
                  color="secondary"
                  hasTabularNumbers
                >
                  {outLineCount} 行 · {output.length} 字
                </Text>
                {output && (
                  <IconButton
                    size="sm"
                    variant="ghost"
                    label="将输出填入输入"
                    tooltip="将输出作为新输入"
                    icon={<ArrowLeftRight className="size-3.5" />}
                    onClick={() => setInput(output)}
                  />
                )}
                {downloadFilename && output && (
                  <IconButton
                    size="sm"
                    variant="ghost"
                    label="下载结果"
                    tooltip="下载文件"
                    icon={<Download className="size-3.5" />}
                    onClick={handleDownload}
                  />
                )}
                <Button
                  size="sm"
                  variant={copied ? "primary" : "secondary"}
                  label={copied ? "已复制" : "复制"}
                  isDisabled={!output}
                  icon={
                    copied ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )
                  }
                  onClick={handleCopy}
                />
              </HStack>
            </HStack>

            {error ? (
              <VStack padding={4} width="100%">
                <Card variant="muted" padding={3} className="w-full border border-rose-500/40">
                  <Text type="supporting" className="text-[var(--color-text-error)]">
                    {error}
                  </Text>
                </Card>
              </VStack>
            ) : (
              <output className="block w-full flex-1 min-h-[240px] p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-all text-[var(--color-text-primary)]">
                {output ? (
                  output
                ) : (
                  <Text type="supporting" color="disabled">
                    转换结果将实时显示在这里…
                  </Text>
                )}
              </output>
            )}
          </VStack>
        </div>
      </VStack>
    </Card>
  );
}
