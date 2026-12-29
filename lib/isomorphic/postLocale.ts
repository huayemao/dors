import { SITE_META } from "@/constants";

export type PostUIStrings = {
  back: string;
  home: string;
  books: string;
  articleCrumb: string;
  bookCrumb: string;
  inBooks: string;
  bookToc: string;
  totalPosts: (count: number) => string;
  relatedContent: string;
  outline: string;
  outlineJump: string;
  actionsTitle: string;
  share: string;
  shareCopied: string;
  edit: string;
  comment: string;
  viewMarkdown: string;
  markdownSubtitle: string;
  copy: string;
  copied: string;
  slugLabel: (slug: string) => string;
  idLabel: (id: number | string) => string;
  updatedAt: (date: string) => string;
  createdAt: (date: string) => string;
  wordCount: (count: number) => string;
  authorName: string;
  siteName: string;
};

const ZH_STRINGS: PostUIStrings = {
  back: "返回",
  home: "首页",
  books: "知识库",
  articleCrumb: "文章",
  bookCrumb: "书册",
  inBooks: "本文收录于以下知识库",
  bookToc: "知识库目录",
  totalPosts: (count) => `共 ${count} 篇`,
  relatedContent: "相关内容",
  outline: "文章大纲",
  outlineJump: "跳转至章节…",
  actionsTitle: "文章信息与操作",
  share: "分享文章",
  shareCopied: "链接已复制",
  edit: "编辑文章",
  comment: "参与讨论",
  viewMarkdown: "查看 Markdown",
  markdownSubtitle: "Markdown 源码",
  copy: "复制",
  copied: "已复制",
  slugLabel: (slug) => `文章 Slug: ${slug}`,
  idLabel: (id) => `文章 ID: ${id}`,
  updatedAt: (date) => `更新于 ${date}`,
  createdAt: (date) => `创建于 ${date}`,
  wordCount: (count) => `${count} 字`,
  authorName: SITE_META.author.name,
  siteName: SITE_META.name,
};

const EN_STRINGS: PostUIStrings = {
  back: "Back",
  home: "Home",
  books: "Books",
  articleCrumb: "Article",
  bookCrumb: "Book",
  inBooks: "Featured in",
  bookToc: "Table of Contents",
  totalPosts: (count) => `${count} article${count === 1 ? "" : "s"}`,
  relatedContent: "Related Articles",
  outline: "On this page",
  outlineJump: "Jump to section…",
  actionsTitle: "Article Info & Actions",
  share: "Share article",
  shareCopied: "Link copied",
  edit: "Edit article",
  comment: "Join discussion",
  viewMarkdown: "View Markdown",
  markdownSubtitle: "Markdown Source",
  copy: "Copy",
  copied: "Copied",
  slugLabel: (slug) => `Slug: ${slug}`,
  idLabel: (id) => `ID: ${id}`,
  updatedAt: (date) => `Updated ${date}`,
  createdAt: (date) => `Published ${date}`,
  wordCount: (count) => `${count} words`,
  authorName: "huayemao",
  siteName: "huayemao's Digital Garden",
};

const OG_LOCALE_MAP: Record<string, string> = {
  en: "en_US",
  "en-us": "en_US",
  "en-gb": "en_GB",
  zh: "zh_CN",
  "zh-cn": "zh_CN",
  "zh-tw": "zh_TW",
  "zh-hk": "zh_HK",
  ja: "ja_JP",
  "ja-jp": "ja_JP",
  ko: "ko_KR",
  "ko-kr": "ko_KR",
  fr: "fr_FR",
  de: "de_DE",
  es: "es_ES",
};

export function getPostLang(meta: unknown): string | undefined {
  if (!meta || typeof meta !== "object") {
    return undefined;
  }
  const raw = (meta as Record<string, unknown>).lang;
  if (typeof raw !== "string") {
    return undefined;
  }
  const trimmed = raw.trim();
  return trimmed || undefined;
}

export function isEnglishLang(lang?: string): boolean {
  if (!lang) return false;
  return lang.toLowerCase().startsWith("en");
}

export function getOgLocale(lang?: string): string {
  if (!lang) return "zh_CN";
  const key = lang.toLowerCase();
  if (OG_LOCALE_MAP[key]) {
    return OG_LOCALE_MAP[key];
  }
  const parts = lang.split("-");
  if (parts.length === 2) {
    return `${parts[0].toLowerCase()}_${parts[1].toUpperCase()}`;
  }
  return lang;
}

export function getPostStrings(lang?: string): PostUIStrings {
  if (isEnglishLang(lang)) {
    return EN_STRINGS;
  }
  return ZH_STRINGS;
}
