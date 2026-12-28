import { SITE_META } from "@/constants";

export type PostUIStrings = {
  back: string;
  inBooks: string;
  bookToc: string;
  totalPosts: (count: number) => string;
  relatedContent: string;
  authorName: string;
  siteName: string;
};

const ZH_STRINGS: PostUIStrings = {
  back: "返回",
  inBooks: "本文收录于以下知识库",
  bookToc: "知识库目录",
  totalPosts: (count) => `共 ${count} 篇`,
  relatedContent: "相关内容",
  authorName: SITE_META.author.name,
  siteName: SITE_META.name,
};

const EN_STRINGS: PostUIStrings = {
  back: "Back",
  inBooks: "Featured in",
  bookToc: "Table of Contents",
  totalPosts: (count) => `${count} article${count === 1 ? "" : "s"}`,
  relatedContent: "Related Articles",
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
