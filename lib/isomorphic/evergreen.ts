export type EvergreenBlockType =
  | "hero-image"
  | "carousel"
  | "post-list"
  | "split-feature"
  | "stat-quote"
  | "link-grid";

export type EvergreenTone =
  | "default"
  | "muted"
  | "warm"
  | "sage"
  | "ocean"
  | "plum"
  | "ink";

export type EvergreenOverlayStyle = "none" | "subtle" | "glass" | "dark";

export type EvergreenColSpan = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 12;
export type EvergreenRowSpan = 1 | 2 | 3;

export interface EvergreenLinkItem {
  id: string;
  label: string;
  description?: string;
  href: string;
  badge?: string;
  imgUrl?: string;
}

export interface ActivityCardConfig {
  id: string;
  postId: number;
  title: string;
  description: string;
  actionName: string;
  imgUrl?: string;
  info?: string;
  href?: string;
  postIds?: number[];
  displayMode?: "carousel" | "list";

  // Extended visual Bento builder fields
  blockType?: EvergreenBlockType;
  colSpan?: EvergreenColSpan;
  rowSpan?: EvergreenRowSpan;
  eyebrow?: string;
  tone?: EvergreenTone;
  overlayStyle?: EvergreenOverlayStyle;
  align?: "left" | "center";
  imagePosition?: "left" | "right";
  showThumbnails?: boolean;
  autoPlay?: boolean;
  metricValue?: string;
  metricLabel?: string;
  links?: EvergreenLinkItem[];
}

export const EVERGREEN_BLOCK_TYPES: Array<{
  value: EvergreenBlockType;
  label: string;
  shortDesc: string;
  defaultColSpan: EvergreenColSpan;
  defaultRowSpan: EvergreenRowSpan;
}> = [
  {
    value: "hero-image",
    label: "封面图文卡",
    shortDesc: "全幅封面配标题与行动链接，适合主推项目或专题",
    defaultColSpan: 6,
    defaultRowSpan: 2,
  },
  {
    value: "carousel",
    label: "文章轮播",
    shortDesc: "多篇文章封面轮播切换，支持自动播放与指示器",
    defaultColSpan: 7,
    defaultRowSpan: 2,
  },
  {
    value: "post-list",
    label: "文章列表",
    shortDesc: "带容器标题的精选文章清单，支持缩略图与时间展示",
    defaultColSpan: 5,
    defaultRowSpan: 2,
  },
  {
    value: "split-feature",
    label: "左右图文专题",
    shortDesc: "杂志风左右分栏卡片，适合深度文章与特色栏目",
    defaultColSpan: 8,
    defaultRowSpan: 2,
  },
  {
    value: "stat-quote",
    label: "宣言 / 数据卡",
    shortDesc: "纯排版或大数字指标卡片，给画布增添呼吸感",
    defaultColSpan: 4,
    defaultRowSpan: 1,
  },
  {
    value: "link-grid",
    label: "快捷入口集合",
    shortDesc: "聚合多个常用工具、页面或专题的快捷网格容器",
    defaultColSpan: 6,
    defaultRowSpan: 1,
  },
];

export const EVERGREEN_COL_SPAN_OPTIONS: Array<{
  value: EvergreenColSpan;
  label: string;
  shortLabel: string;
}> = [
  { value: 3, label: "3/12（1/4 宽）", shortLabel: "1/4" },
  { value: 4, label: "4/12（1/3 宽）", shortLabel: "1/3" },
  { value: 5, label: "5/12（窄栏）", shortLabel: "5/12" },
  { value: 6, label: "6/12（半宽）", shortLabel: "1/2" },
  { value: 7, label: "7/12（主栏）", shortLabel: "7/12" },
  { value: 8, label: "8/12（2/3 宽）", shortLabel: "2/3" },
  { value: 9, label: "9/12（3/4 宽）", shortLabel: "3/4" },
  { value: 12, label: "12/12（整行）", shortLabel: "整行" },
];

export const EVERGREEN_ROW_SPAN_OPTIONS: Array<{
  value: EvergreenRowSpan;
  label: string;
  shortLabel: string;
}> = [
  { value: 1, label: "1 行高（紧凑）", shortLabel: "1行" },
  { value: 2, label: "2 行高（标准）", shortLabel: "2行" },
  { value: 3, label: "3 行高（高大）", shortLabel: "3行" },
];

export const EVERGREEN_TONE_OPTIONS: Array<{
  value: EvergreenTone;
  label: string;
  previewClass: string;
}> = [
  {
    value: "default",
    label: "纸白默认",
    previewClass: "bg-[var(--color-background-surface)] border-[var(--color-border)]",
  },
  {
    value: "muted",
    label: "石质灰调",
    previewClass: "bg-stone-100/90 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700",
  },
  {
    value: "warm",
    label: "暖杏流光",
    previewClass:
      "bg-gradient-to-br from-amber-50 via-orange-50/70 to-rose-50/60 dark:from-amber-950/45 dark:via-orange-950/30 dark:to-stone-900 border-amber-200/70 dark:border-amber-800/40",
  },
  {
    value: "sage",
    label: "常青松雾",
    previewClass:
      "bg-gradient-to-br from-emerald-50 via-teal-50/70 to-stone-50 dark:from-emerald-950/45 dark:via-teal-950/30 dark:to-stone-900 border-emerald-200/70 dark:border-emerald-800/40",
  },
  {
    value: "ocean",
    label: "晴海雾蓝",
    previewClass:
      "bg-gradient-to-br from-sky-50 via-blue-50/70 to-indigo-50/50 dark:from-sky-950/45 dark:via-blue-950/30 dark:to-stone-900 border-sky-200/70 dark:border-sky-800/40",
  },
  {
    value: "plum",
    label: "暮色丁香",
    previewClass:
      "bg-gradient-to-br from-violet-50 via-purple-50/70 to-fuchsia-50/50 dark:from-violet-950/45 dark:via-purple-950/30 dark:to-stone-900 border-violet-200/70 dark:border-violet-800/40",
  },
  {
    value: "ink",
    label: "深墨暗夜",
    previewClass:
      "bg-gradient-to-br from-zinc-900 via-stone-900 to-neutral-800 text-white border-zinc-700/80",
  },
];

export const COL_SPAN_CLASSES: Record<EvergreenColSpan, string> = {
  3: "lg:col-span-3 md:col-span-3",
  4: "lg:col-span-4 md:col-span-3",
  5: "lg:col-span-5 md:col-span-3",
  6: "lg:col-span-6 md:col-span-6",
  7: "lg:col-span-7 md:col-span-6",
  8: "lg:col-span-8 md:col-span-6",
  9: "lg:col-span-9 md:col-span-6",
  12: "lg:col-span-12 md:col-span-6",
};

export const ROW_SPAN_CLASSES: Record<EvergreenRowSpan, string> = {
  1: "md:row-span-1 lg:row-span-1",
  2: "md:row-span-2 lg:row-span-2",
  3: "md:row-span-3 lg:row-span-3",
};

export const VALID_COL_SPANS: EvergreenColSpan[] = [3, 4, 5, 6, 7, 8, 9, 12];
export const VALID_ROW_SPANS: EvergreenRowSpan[] = [1, 2, 3];

export function resolveBlockType(
  card: Partial<Omit<ActivityCardConfig, "id">>
): EvergreenBlockType {
  if (
    card.blockType === "hero-image" ||
    card.blockType === "carousel" ||
    card.blockType === "post-list" ||
    card.blockType === "split-feature" ||
    card.blockType === "stat-quote" ||
    card.blockType === "link-grid"
  ) {
    return card.blockType;
  }

  const hasPosts = Array.isArray(card.postIds) && card.postIds.length > 0;
  if (hasPosts) {
    return card.displayMode === "list" ? "post-list" : "carousel";
  }

  return "hero-image";
}

export function normalizeColSpan(val: unknown): EvergreenColSpan | undefined {
  const n = Number(val);
  if (VALID_COL_SPANS.includes(n as EvergreenColSpan)) {
    return n as EvergreenColSpan;
  }
  return undefined;
}

export function normalizeRowSpan(val: unknown): EvergreenRowSpan | undefined {
  const n = Number(val);
  if (VALID_ROW_SPANS.includes(n as EvergreenRowSpan)) {
    return n as EvergreenRowSpan;
  }
  return undefined;
}

export function resolveGridSpan(
  card: Partial<Omit<ActivityCardConfig, "id">>,
  index: number,
  total: number
): { colSpan: EvergreenColSpan; rowSpan: EvergreenRowSpan } {
  const explicitCol = normalizeColSpan(card.colSpan);
  const explicitRow = normalizeRowSpan(card.rowSpan);

  let defaultCol: EvergreenColSpan = 4;
  let defaultRow: EvergreenRowSpan = 1;

  if (total === 1) {
    defaultCol = 12;
    defaultRow = 2;
  } else if (total === 2) {
    defaultCol = index === 0 ? 7 : 5;
    defaultRow = 2;
  } else {
    if (index === 0) {
      defaultCol = 7;
      defaultRow = 2;
    } else if (index === 1 || index === 2) {
      defaultCol = 5;
      defaultRow = 1;
    } else {
      defaultCol = 4;
      defaultRow = 1;
    }
  }

  return {
    colSpan: explicitCol ?? defaultCol,
    rowSpan: explicitRow ?? defaultRow,
  };
}

export function getToneClasses(tone?: EvergreenTone): {
  surface: string;
  isDarkSurface: boolean;
} {
  const matched = EVERGREEN_TONE_OPTIONS.find((t) => t.value === tone);
  return {
    surface: matched?.previewClass || EVERGREEN_TONE_OPTIONS[0].previewClass,
    isDarkSurface: tone === "ink",
  };
}

export const EVERGREEN_LAYOUT_PRESETS: Array<{
  id: string;
  name: string;
  description: string;
  spans: Array<{ colSpan: EvergreenColSpan; rowSpan: EvergreenRowSpan }>;
}> = [
  {
    id: "classic-editorial",
    name: "经典杂志 7+5",
    description: "左侧主视觉大图 + 右侧上下双栏 + 底部三列",
    spans: [
      { colSpan: 7, rowSpan: 2 },
      { colSpan: 5, rowSpan: 1 },
      { colSpan: 5, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
    ],
  },
  {
    id: "bento-showcase",
    name: "Bento 混排画廊",
    description: "8+4 黄金首屏 + 4+8 错落对称，层次丰富",
    spans: [
      { colSpan: 8, rowSpan: 2 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 2 },
      { colSpan: 8, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
    ],
  },
  {
    id: "balanced-grid",
    name: "三列均衡橱窗",
    description: "整洁对称的三栏或两栏卡片陈列",
    spans: [
      { colSpan: 6, rowSpan: 2 },
      { colSpan: 6, rowSpan: 2 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
    ],
  },
  {
    id: "spotlight-banner",
    name: "全宽头图 + 矩阵",
    description: "顶部通栏专题横幅 + 下方自由模块矩阵",
    spans: [
      { colSpan: 12, rowSpan: 2 },
      { colSpan: 6, rowSpan: 1 },
      { colSpan: 6, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
      { colSpan: 4, rowSpan: 1 },
    ],
  },
];
