"use client";

import { useEffect } from "react";

export function PostLangSync({ lang }: { lang?: string }) {
  useEffect(() => {
    if (!lang) return;
    const prevLang = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prevLang || "zh-CN";
    };
  }, [lang]);

  return null;
}
