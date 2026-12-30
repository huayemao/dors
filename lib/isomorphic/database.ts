/**
 * Pure-Markdown-compatible Notion-style Database format.
 *
 * Stored in `post.content` as standard GFM Markdown Table + an invisible
 * HTML comment `<!-- db-schema: {...} -->` carrying column types and view defaults.
 * Any standard Markdown viewer renders it cleanly as a table with zero MDX required.
 */

export type DatabaseColumnType =
  | "title"
  | "text"
  | "url"
  | "image"
  | "select"
  | "multi_select"
  | "number"
  | "checkbox"
  | "date";

export type DatabaseViewLayout = "gallery" | "board" | "table" | "form";

export type DatabaseViewType = DatabaseViewLayout | "markdown";

export type DatabaseSortOrder = "asc" | "desc";

export interface DatabaseSortRule {
  field: string;
  order: DatabaseSortOrder;
}

export type DatabaseFilterOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "is_empty"
  | "is_not_empty";

export interface DatabaseFilterRule {
  field: string;
  operator: DatabaseFilterOperator;
  value?: string;
}

export interface DatabaseViewConfig {
  id: string;
  name: string;
  type: DatabaseViewLayout;
  groupBy?: string;
  sorts?: DatabaseSortRule[];
  filters?: DatabaseFilterRule[];
}

export interface DatabaseColumn {
  key: string;
  type: DatabaseColumnType;
  options?: string[];
}

export interface DatabaseSchema {
  version: 1;
  defaultView: DatabaseViewLayout;
  defaultViewId?: string;
  groupBy?: string;
  sortBy?: string;
  sortOrder?: DatabaseSortOrder;
  views?: DatabaseViewConfig[];
  columns: DatabaseColumn[];
}

export interface DatabaseRow {
  _id: string;
  [key: string]: string;
}

export interface DatabaseDocument {
  schema: DatabaseSchema;
  rows: DatabaseRow[];
  /** Optional freeform Markdown notes placed below the table */
  notes?: string;
}

const SCHEMA_COMMENT_RE = /<!--\s*db-schema:\s*([\s\S]*?)\s*-->/;

function escapeTableCell(value: string): string {
  return String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

function unescapeTableCell(value: string): string {
  return value.replace(/\\\|/g, "|").trim();
}

/**
 * Splits a single GFM table row into cells while respecting escaped pipes `\|`.
 */
function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let current = "";
  let escaped = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (escaped) {
      current += ch === "|" ? "\\|" : `\\${ch}`;
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (ch === "|") {
      cells.push(unescapeTableCell(current));
      current = "";
      continue;
    }
    current += ch;
  }
  if (escaped) current += "\\";
  cells.push(unescapeTableCell(current));
  return cells;
}

function isSeparatorRow(line: string): boolean {
  const cells = splitTableRow(line);
  return (
    cells.length > 0 &&
    cells.every((c) => /^:?-{2,}:?$/.test(c.trim()))
  );
}

function inferColumnType(
  key: string,
  values: string[],
  index: number
): DatabaseColumnType {
  if (index === 0) return "title";
  const nonEmpty = values.map((v) => v.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return "text";

  const lowerKey = key.toLowerCase();
  if (
    lowerKey.includes("cover") ||
    lowerKey.includes("image") ||
    lowerKey.includes("img") ||
    lowerKey.includes("封面") ||
    lowerKey.includes("图片") ||
    lowerKey.includes("缩略图")
  ) {
    return "image";
  }

  if (
    lowerKey.includes("url") ||
    lowerKey.includes("link") ||
    lowerKey.includes("链接") ||
    lowerKey.includes("地址")
  ) {
    return "url";
  }

  if (
    nonEmpty.every(
      (v) =>
        v.startsWith("http://") ||
        v.startsWith("https://") ||
        v.startsWith("/") ||
        v.startsWith("chrome://")
    )
  ) {
    return "url";
  }

  if (
    nonEmpty.every((v) =>
      ["true", "false", "yes", "no", "✓", "✗", "是", "否"].includes(
        v.toLowerCase()
      )
    )
  ) {
    return "checkbox";
  }

  if (nonEmpty.every((v) => /^-?\d+(\.\d+)?$/.test(v))) {
    return "number";
  }

  if (nonEmpty.every((v) => /^\d{4}-\d{2}-\d{2}/.test(v))) {
    return "date";
  }

  if (
    lowerKey.includes("分类") ||
    lowerKey.includes("状态") ||
    lowerKey.includes("类型") ||
    lowerKey.includes("category") ||
    lowerKey.includes("status")
  ) {
    return "select";
  }

  if (lowerKey.includes("标签") || lowerKey.includes("tags")) {
    return "multi_select";
  }

  return "text";
}

export function makeViewSlug(name: string, existingIds: string[]): string {
  const base =
    name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\u4e00-\u9fa5_-]/g, "")
      .slice(0, 32) || "view";

  const taken = new Set(existingIds);
  if (!taken.has(base)) return base;
  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

export function buildDefaultViews(
  columns: DatabaseColumn[],
  defaultLayout: DatabaseViewLayout = "gallery",
  groupBy?: string,
  sorts?: DatabaseSortRule[]
): { views: DatabaseViewConfig[]; defaultViewId: string } {
  const resolvedGroupBy =
    groupBy && columns.some((c) => c.key === groupBy)
      ? groupBy
      : columns.find((c) => c.type === "select")?.key;

  const baseSorts = sorts && sorts.length > 0 ? sorts : undefined;

  const views: DatabaseViewConfig[] = [
    {
      id: "gallery",
      name: "卡片画廊",
      type: "gallery",
      ...(resolvedGroupBy ? { groupBy: resolvedGroupBy } : {}),
      ...(baseSorts ? { sorts: baseSorts } : {}),
    },
    {
      id: "board",
      name: "分类看板",
      type: "board",
      ...(resolvedGroupBy ? { groupBy: resolvedGroupBy } : {}),
      ...(baseSorts ? { sorts: baseSorts } : {}),
    },
    {
      id: "table",
      name: "表格视图",
      type: "table",
      ...(baseSorts ? { sorts: baseSorts } : {}),
    },
    {
      id: "form",
      name: "表单录入",
      type: "form",
    },
  ];

  const defaultViewId =
    views.find((v) => v.type === defaultLayout)?.id || views[0].id;

  return { views, defaultViewId };
}

function sanitizeViewConfigs(
  rawViews: DatabaseViewConfig[] | undefined,
  columns: DatabaseColumn[],
  fallbackLayout: DatabaseViewLayout,
  fallbackGroupBy?: string,
  fallbackSorts?: DatabaseSortRule[]
): { views: DatabaseViewConfig[]; defaultViewId: string } {
  const colKeys = new Set(columns.map((c) => c.key));
  if (!Array.isArray(rawViews) || rawViews.length === 0) {
    return buildDefaultViews(
      columns,
      fallbackLayout,
      fallbackGroupBy,
      fallbackSorts
    );
  }

  const usedIds: string[] = [];
  const validLayouts = new Set<DatabaseViewLayout>([
    "gallery",
    "board",
    "table",
    "form",
  ]);
  const validOps = new Set<DatabaseFilterOperator>([
    "equals",
    "not_equals",
    "contains",
    "is_empty",
    "is_not_empty",
  ]);

  const cleaned: DatabaseViewConfig[] = [];
  for (const v of rawViews) {
    if (!v || typeof v !== "object") continue;
    const name = String(v.name || "未命名视图").trim() || "未命名视图";
    const id = v.id && !usedIds.includes(v.id)
      ? String(v.id)
      : makeViewSlug(name, usedIds);
    usedIds.push(id);

    const type: DatabaseViewLayout = validLayouts.has(v.type)
      ? v.type
      : "table";
    const groupBy =
      v.groupBy && colKeys.has(v.groupBy) ? v.groupBy : undefined;
    const sorts = Array.isArray(v.sorts)
      ? v.sorts
          .filter((s) => s && colKeys.has(s.field))
          .map((s) => ({
            field: s.field,
            order: (s.order === "desc" ? "desc" : "asc") as DatabaseSortOrder,
          }))
      : undefined;
    const filters = Array.isArray(v.filters)
      ? v.filters
          .filter((f) => f && colKeys.has(f.field) && validOps.has(f.operator))
          .map((f) => ({
            field: f.field,
            operator: f.operator,
            ...(f.value !== undefined ? { value: String(f.value) } : {}),
          }))
      : undefined;

    cleaned.push({
      id,
      name,
      type,
      ...(groupBy ? { groupBy } : {}),
      ...(sorts && sorts.length > 0 ? { sorts } : {}),
      ...(filters && filters.length > 0 ? { filters } : {}),
    });
  }

  if (cleaned.length === 0) {
    return buildDefaultViews(
      columns,
      fallbackLayout,
      fallbackGroupBy,
      fallbackSorts
    );
  }

  return { views: cleaned, defaultViewId: cleaned[0].id };
}

export function createDefaultDatabaseDocument(): DatabaseDocument {
  const columns: DatabaseColumn[] = [
    { key: "名称", type: "title" },
    { key: "链接", type: "url" },
    { key: "分类", type: "select" },
    { key: "描述", type: "text" },
  ];
  const { views, defaultViewId } = buildDefaultViews(
    columns,
    "gallery",
    "分类"
  );
  return {
    schema: {
      version: 1,
      defaultView: "gallery",
      defaultViewId,
      groupBy: "分类",
      views,
      columns,
    },
    rows: [],
    notes: "",
  };
}

/**
 * Parses a pure Markdown string (with optional `<!-- db-schema: ... -->` comment)
 * into a structured DatabaseDocument.
 */
export function parseMarkdownDatabase(raw: string | null | undefined): DatabaseDocument {
  const input = (raw || "").trim();
  if (!input) {
    return createDefaultDatabaseDocument();
  }

  // 1. Extract optional schema comment
  let parsedSchema: Partial<DatabaseSchema> | null = null;
  let body = input;
  const schemaMatch = input.match(SCHEMA_COMMENT_RE);
  if (schemaMatch) {
    try {
      parsedSchema = JSON.parse(schemaMatch[1]);
    } catch {
      parsedSchema = null;
    }
    body = input.replace(SCHEMA_COMMENT_RE, "").trim();
  }

  // 2. Find the first GFM table block
  const lines = body.split(/\r?\n/);
  let tableStart = -1;
  let tableEnd = -1;

  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    const next = lines[i + 1].trim();
    if (line.includes("|") && next.includes("|") && isSeparatorRow(next)) {
      tableStart = i;
      tableEnd = i + 2;
      while (tableEnd < lines.length && lines[tableEnd].trim().includes("|")) {
        tableEnd++;
      }
      break;
    }
  }

  if (tableStart === -1) {
    const fallback = createDefaultDatabaseDocument();
    if (parsedSchema?.columns && parsedSchema.columns.length > 0) {
      fallback.schema = {
        version: 1,
        defaultView: parsedSchema.defaultView || "table",
        groupBy: parsedSchema.groupBy,
        sortBy: parsedSchema.sortBy,
        sortOrder: parsedSchema.sortOrder === "desc" ? "desc" : parsedSchema.sortBy ? "asc" : undefined,
        columns: parsedSchema.columns,
      };
    }
    fallback.notes = body;
    return fallback;
  }

  const headers = splitTableRow(lines[tableStart]).filter(Boolean);
  const rawRows: string[][] = [];
  for (let i = tableStart + 2; i < tableEnd; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    rawRows.push(splitTableRow(line));
  }

  // 3. Reconcile schema columns with table headers
  const schemaColMap = new Map<string, DatabaseColumn>();
  if (Array.isArray(parsedSchema?.columns)) {
    for (const col of parsedSchema.columns) {
      if (col?.key) schemaColMap.set(col.key, col);
    }
  }

  const columns: DatabaseColumn[] = headers.map((key, idx) => {
    const existing = schemaColMap.get(key);
    const colValues = rawRows.map((r) => r[idx] || "");
    if (existing) {
      return {
        ...existing,
        key,
      };
    }
    return {
      key,
      type: inferColumnType(key, colValues, idx),
    };
  });

  const rows: DatabaseRow[] = rawRows.map((cells, rowIdx) => {
    const row: DatabaseRow = { _id: `row-${rowIdx}-${Date.now()}` };
    columns.forEach((col, colIdx) => {
      row[col.key] = cells[colIdx] ?? "";
    });
    return row;
  });

  // Collect any freeform notes outside the table
  const before = lines.slice(0, tableStart).join("\n").trim();
  const after = lines.slice(tableEnd).join("\n").trim();
  const notes = [before, after].filter(Boolean).join("\n\n");

  const defaultSelectCol = columns.find((c) => c.type === "select")?.key;
  const groupBy =
    parsedSchema?.groupBy && columns.some((c) => c.key === parsedSchema?.groupBy)
      ? parsedSchema.groupBy
      : defaultSelectCol;
  const sortBy =
    parsedSchema?.sortBy && columns.some((c) => c.key === parsedSchema?.sortBy)
      ? parsedSchema.sortBy
      : undefined;
  const sortOrder: DatabaseSortOrder | undefined = sortBy
    ? parsedSchema?.sortOrder === "desc"
      ? "desc"
      : "asc"
    : undefined;
  const legacySorts: DatabaseSortRule[] | undefined = sortBy
    ? [{ field: sortBy, order: sortOrder || "asc" }]
    : undefined;

  const defaultLayout: DatabaseViewLayout =
    parsedSchema?.defaultView === "gallery" ||
    parsedSchema?.defaultView === "board" ||
    parsedSchema?.defaultView === "form"
      ? parsedSchema.defaultView
      : "table";

  const { views, defaultViewId: synthesizedDefaultId } = sanitizeViewConfigs(
    parsedSchema?.views,
    columns,
    defaultLayout,
    groupBy,
    legacySorts
  );

  const defaultViewId =
    parsedSchema?.defaultViewId &&
    views.some((v) => v.id === parsedSchema?.defaultViewId)
      ? parsedSchema.defaultViewId
      : synthesizedDefaultId;

  return {
    schema: {
      version: 1,
      defaultView: defaultLayout,
      defaultViewId,
      groupBy,
      ...(sortBy ? { sortBy, sortOrder } : {}),
      views,
      columns,
    },
    rows,
    notes,
  };
}

/**
 * Serializes a DatabaseDocument back into 100% standard GFM Markdown
 * (invisible schema comment + clean Markdown table + optional trailing notes).
 */
export function serializeDatabaseToMarkdown(doc: DatabaseDocument): string {
  const { schema, rows, notes } = doc;
  const columns = schema.columns.length > 0
    ? schema.columns
    : createDefaultDatabaseDocument().schema.columns;

  const cleanViews =
    schema.views && schema.views.length > 0
      ? schema.views.map((v) => ({
          id: v.id,
          name: v.name,
          type: v.type,
          ...(v.groupBy ? { groupBy: v.groupBy } : {}),
          ...(v.sorts && v.sorts.length > 0 ? { sorts: v.sorts } : {}),
          ...(v.filters && v.filters.length > 0 ? { filters: v.filters } : {}),
        }))
      : undefined;

  const cleanSchema: DatabaseSchema = {
    version: 1,
    defaultView: schema.defaultView || "table",
    ...(schema.defaultViewId ? { defaultViewId: schema.defaultViewId } : {}),
    ...(schema.groupBy ? { groupBy: schema.groupBy } : {}),
    ...(schema.sortBy
      ? {
          sortBy: schema.sortBy,
          sortOrder: schema.sortOrder === "desc" ? "desc" : "asc",
        }
      : {}),
    ...(cleanViews ? { views: cleanViews } : {}),
    columns: columns.map((c) => ({
      key: c.key,
      type: c.type,
      ...(c.options && c.options.length > 0 ? { options: c.options } : {}),
    })),
  };

  const schemaLine = `<!-- db-schema: ${JSON.stringify(cleanSchema)} -->`;
  const headerLine = `| ${columns.map((c) => escapeTableCell(c.key)).join(" | ")} |`;
  const sepLine = `| ${columns.map(() => "---").join(" | ")} |`;
  const rowLines = rows.map(
    (row) =>
      `| ${columns
        .map((c) => escapeTableCell(row[c.key] ?? ""))
        .join(" | ")} |`
  );

  const parts = [schemaLine, "", headerLine, sepLine, ...rowLines];
  if (notes && notes.trim()) {
    parts.push("", notes.trim());
  }
  return parts.join("\n");
}

/**
 * Exports a DatabaseDocument as clean hierarchical Markdown (`## Group` + bullet links)
 * for portability into any static Markdown doc or note.
 */
export function exportDatabaseAsMarkdownList(doc: DatabaseDocument): string {
  const { schema, rows } = doc;
  const titleCol =
    schema.columns.find((c) => c.type === "title")?.key ||
    schema.columns[0]?.key ||
    "名称";
  const urlCol = schema.columns.find((c) => c.type === "url")?.key;
  const groupCol =
    schema.groupBy || schema.columns.find((c) => c.type === "select")?.key;
  const subGroupCol = schema.columns.find(
    (c) => c.type === "select" && c.key !== groupCol
  )?.key;
  const descCol = schema.columns.find(
    (c) => c.type === "text" && c.key !== titleCol
  )?.key;

  const formatRow = (row: DatabaseRow): string => {
    const title = (row[titleCol] || "未命名").trim();
    const url = urlCol ? (row[urlCol] || "").trim() : "";
    const desc = descCol ? (row[descCol] || "").trim() : "";
    if (url) {
      return desc
        ? `- [${title}](${url} "${desc.replace(/"/g, '\\"')}")`
        : `- [${title}](${url})`;
    }
    return desc ? `- **${title}** — ${desc}` : `- ${title}`;
  };

  if (!groupCol) {
    return rows.map(formatRow).join("\n");
  }

  const groupOrder: string[] = [];
  const grouped = new Map<string, DatabaseRow[]>();
  for (const row of rows) {
    const g = (row[groupCol] || "未分类").trim() || "未分类";
    if (!grouped.has(g)) {
      grouped.set(g, []);
      groupOrder.push(g);
    }
    grouped.get(g)!.push(row);
  }

  const sections: string[] = [];
  for (const group of groupOrder) {
    const groupRows = grouped.get(group) || [];
    const lines: string[] = [`## ${group}`];

    if (subGroupCol) {
      const direct = groupRows.filter((r) => !(r[subGroupCol] || "").trim());
      if (direct.length > 0) {
        lines.push(...direct.map(formatRow));
      }

      const subOrder: string[] = [];
      const subMap = new Map<string, DatabaseRow[]>();
      for (const r of groupRows) {
        const sg = (r[subGroupCol] || "").trim();
        if (!sg) continue;
        if (!subMap.has(sg)) {
          subMap.set(sg, []);
          subOrder.push(sg);
        }
        subMap.get(sg)!.push(r);
      }

      for (const sg of subOrder) {
        lines.push("", `### ${sg}`, ...(subMap.get(sg) || []).map(formatRow));
      }
    } else {
      lines.push(...groupRows.map(formatRow));
    }

    sections.push(lines.join("\n"));
  }

  return sections.join("\n\n");
}

export function getDistinctValues(rows: DatabaseRow[], key: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const row of rows) {
    const raw = (row[key] || "").trim();
    if (!raw) continue;
    for (const part of raw.split(/[,，]/)) {
      const val = part.trim();
      if (val && !seen.has(val)) {
        seen.add(val);
        result.push(val);
      }
    }
  }
  return result;
}

function isTruthyCheckbox(val: string): boolean {
  const normalized = val.trim().toLowerCase();
  return (
    normalized === "true" ||
    normalized === "1" ||
    normalized === "yes" ||
    normalized === "✓" ||
    normalized === "是" ||
    normalized === "[x]"
  );
}

/**
 * Applies structured view filter rules (AND logic).
 */
export function applyDatabaseFilters(
  rows: DatabaseRow[],
  filters: DatabaseFilterRule[] | undefined
): DatabaseRow[] {
  if (!filters || filters.length === 0) return rows;
  return rows.filter((row) =>
    filters.every((rule) => {
      const raw = (row[rule.field] || "").trim();
      const target = (rule.value || "").trim();
      switch (rule.operator) {
        case "is_empty":
          return raw.length === 0;
        case "is_not_empty":
          return raw.length > 0;
        case "equals":
          return raw.toLowerCase() === target.toLowerCase();
        case "not_equals":
          return raw.toLowerCase() !== target.toLowerCase();
        case "contains":
          return raw.toLowerCase().includes(target.toLowerCase());
        default:
          return true;
      }
    })
  );
}

function compareCellValues(
  rawA: string,
  rawB: string,
  colType: DatabaseColumnType,
  dir: 1 | -1
): number {
  if (!rawA && !rawB) return 0;
  if (!rawA) return 1;
  if (!rawB) return -1;

  if (colType === "number") {
    const numA = Number(rawA);
    const numB = Number(rawB);
    if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
      if (numA !== numB) return (numA - numB) * dir;
      return 0;
    }
  }

  if (colType === "checkbox") {
    const boolA = isTruthyCheckbox(rawA) ? 1 : 0;
    const boolB = isTruthyCheckbox(rawB) ? 1 : 0;
    if (boolA !== boolB) return (boolA - boolB) * dir;
    return 0;
  }

  if (colType === "date") {
    const timeA = Date.parse(rawA);
    const timeB = Date.parse(rawB);
    if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
      if (timeA !== timeB) return (timeA - timeB) * dir;
      return 0;
    }
  }

  return (
    rawA.localeCompare(rawB, "zh-CN", {
      numeric: true,
      sensitivity: "base",
    }) * dir
  );
}

/**
 * Sorts database rows by an ordered chain of multi-field sort rules,
 * respecting each column's type. Empty values are always placed at the end.
 */
export function sortDatabaseRows(
  rows: DatabaseRow[],
  sorts: DatabaseSortRule[] | undefined,
  columns: DatabaseColumn[] = []
): DatabaseRow[] {
  if (!sorts || sorts.length === 0) return rows;
  const colTypeMap = new Map<string, DatabaseColumnType>();
  for (const col of columns) {
    colTypeMap.set(col.key, col.type);
  }

  return [...rows].sort((a, b) => {
    for (const rule of sorts) {
      if (!rule.field) continue;
      const rawA = (a[rule.field] || "").trim();
      const rawB = (b[rule.field] || "").trim();
      const colType = colTypeMap.get(rule.field) || "text";
      const dir: 1 | -1 = rule.order === "desc" ? -1 : 1;
      const cmp = compareCellValues(rawA, rawB, colType, dir);
      if (cmp !== 0) return cmp;
    }
    return 0;
  });
}
