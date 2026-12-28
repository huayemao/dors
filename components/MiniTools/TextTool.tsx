"use client";

import { CopyToClipboard } from "@/components/copy-to-clipboard";
import { Download, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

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
    typeof window !== "undefined" ? btoa(unescape(encodeURIComponent(input))) : "",
  "base64-decode": (input) =>
    typeof window !== "undefined" ? decodeURIComponent(escape(atob(input))) : "",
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
  outputLabel = "输出",
  placeholder = "在此粘贴内容...",
  defaultValue = "",
  rows = 6,
  preset,
  transform,
  downloadFilename,
  controls,
}: Props) {
  const [input, setInput] = useState(defaultValue);
  const [values, setValues] = useState<Record<string, string | number | boolean>>(() =>
    getInitialControlValues(controls)
  );

  const setControlValue = (name: string, value: string | number | boolean) => {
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
        const fn = new Function("input", "values", `return (${transform})(input, values);`);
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
    <div className="not-prose my-6 rounded-xl border border-muted-200 dark:border-muted-700 bg-white dark:bg-muted-900 p-5 shadow-sm space-y-4">
      {title && (
        <h3 className="text-base font-semibold text-muted-800 dark:text-white">
          {title}
        </h3>
      )}

      {controls && controls.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-muted-200 dark:border-muted-700 bg-muted-50 dark:bg-muted-800/60 px-4 py-3">
          {controls.map((control) => {
            const val = values[control.name];
            if (control.type === "select") {
              return (
                <label key={control.name} className="inline-flex items-center gap-2 text-sm text-muted-700 dark:text-muted-300">
                  <span className="font-medium whitespace-nowrap">{control.label}</span>
                  <select
                    value={String(val ?? "")}
                    onChange={(e) => setControlValue(control.name, e.target.value)}
                    className="rounded-md border border-muted-300 dark:border-muted-600 bg-white dark:bg-muted-800 px-2.5 py-1 text-sm text-muted-800 dark:text-muted-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {(control.options || []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              );
            }
            if (control.type === "number") {
              return (
                <label key={control.name} className="inline-flex items-center gap-2 text-sm text-muted-700 dark:text-muted-300">
                  <span className="font-medium whitespace-nowrap">{control.label}</span>
                  <input
                    type="number"
                    value={Number(val ?? 0)}
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    onChange={(e) => setControlValue(control.name, Number(e.target.value))}
                    className="w-20 rounded-md border border-muted-300 dark:border-muted-600 bg-white dark:bg-muted-800 px-2.5 py-1 text-sm text-muted-800 dark:text-muted-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </label>
              );
            }
            if (control.type === "checkbox") {
              return (
                <label key={control.name} className="inline-flex items-center gap-2 text-sm text-muted-700 dark:text-muted-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => setControlValue(control.name, e.target.checked)}
                    className="rounded border-muted-300 text-primary-500 focus:ring-primary-500"
                  />
                  <span>{control.label}</span>
                </label>
              );
            }
            return (
              <label key={control.name} className="inline-flex items-center gap-2 text-sm text-muted-700 dark:text-muted-300">
                <span className="font-medium whitespace-nowrap">{control.label}</span>
                <input
                  type="text"
                  value={String(val ?? "")}
                  placeholder={control.placeholder}
                  onChange={(e) => setControlValue(control.name, e.target.value)}
                  className="rounded-md border border-muted-300 dark:border-muted-600 bg-white dark:bg-muted-800 px-2.5 py-1 text-sm text-muted-800 dark:text-muted-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </label>
            );
          })}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-muted-700 dark:text-muted-300">
            {inputLabel}
          </label>
          <div className="flex items-center gap-3 text-xs text-muted-400">
            <span>{lineCount} 行 · {input.length} 字符</span>
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                className="inline-flex items-center gap-1 hover:text-primary-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                清空
              </button>
            )}
          </div>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          className="w-full rounded-lg border border-muted-300 dark:border-muted-700 bg-muted-50 dark:bg-muted-800 p-3 text-sm font-mono text-muted-800 dark:text-muted-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-muted-700 dark:text-muted-300">
            {outputLabel}
          </label>
          <div className="flex items-center gap-3 text-xs text-muted-400">
            <span>{outLineCount} 行 · {output.length} 字符</span>
            {downloadFilename && output && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 hover:text-primary-500 transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                下载
              </button>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-muted-300 dark:border-muted-600 bg-white dark:bg-muted-800 text-muted-700 dark:text-muted-200 hover:border-primary-500 transition-colors cursor-pointer">
              <CopyToClipboard
                getValue={() => output}
                className="h-3.5 w-3.5 cursor-pointer"
              />
              <span>复制</span>
            </span>
          </div>
        </div>
        {error ? (
          <div className="rounded-lg border border-danger-300 bg-danger-50 dark:bg-danger-900/20 p-3 text-sm text-danger-600 dark:text-danger-400">
            {error}
          </div>
        ) : (
          <output className="block w-full min-h-[120px] rounded-lg border border-muted-300 dark:border-muted-700 bg-muted-50 dark:bg-muted-800 p-3 text-sm font-mono whitespace-pre-wrap break-all text-muted-800 dark:text-muted-100">
            {output}
          </output>
        )}
      </div>
    </div>
  );
}
