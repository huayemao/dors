import { nodeTypes, compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import withSlugs from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkShikiTwoslash from "remark-shiki-twoslash";
import theme from "shiki/themes/material-darker.json";

import remarkDirective from "remark-directive";
import remarkMath from "remark-math";
import { components } from "./useComponents";
import { directiveAdapterPlugin } from "./directiveAdapterPlugin";
import withToc from "@stefanprobst/rehype-extract-toc";
import withTocExport from "@stefanprobst/rehype-extract-toc/mdx";
import "katex/dist/katex.min.css";
import { cache } from "react";
import { PluggableList } from "unified";

// Cache for MDX parsing results with bounded LRU eviction
const MAX_MDX_CACHE_SIZE = 50;
const mdxResultCache = new Map<string, any>();

function getCacheKey(content: string): string {
  if (!content) return "";
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    hash = (hash << 5) - hash + content.charCodeAt(i);
    hash |= 0;
  }
  return `${hash}_${content.length}`;
}

function getFromMdxCache(key: string) {
  const item = mdxResultCache.get(key);
  if (item) {
    // Refresh LRU order
    mdxResultCache.delete(key);
    mdxResultCache.set(key, item);
  }
  return item;
}

function setToMdxCache(key: string, value: any) {
  if (mdxResultCache.has(key)) {
    mdxResultCache.delete(key);
  } else if (mdxResultCache.size >= MAX_MDX_CACHE_SIZE) {
    // Evict oldest entry
    const oldestKey = mdxResultCache.keys().next().value;
    if (oldestKey !== undefined) {
      mdxResultCache.delete(oldestKey);
    }
  }
  mdxResultCache.set(key, value);
}

const COMMON_MDX_LANGS = [
  "ts", "js", "jsx", "tsx", "mdx", "md", "json", "html", "css", "powershell", "bash", "java", "c", "cpp", "sql", "vue", "xml", "python", "toml", "yaml"
];

function extractLangsFromMDX(mdx: string): string[] {
  const regex = /```([\w-]+)/g;
  const langs = new Set<string>();
  let match;
  while ((match = regex.exec(mdx))) {
    const lang = match[1].toLowerCase();
    if (COMMON_MDX_LANGS.includes(lang)) {
      langs.add(lang);
    }
  }
  return langs.size > 0 ? Array.from(langs) : ["ts", "js", "bash", "json", "html", "css"];
}

// Timeout for MDX parsing (in milliseconds)
const MDX_TIMEOUT = 10000; // 10 seconds

export default cache(parseMDX);

async function parseMDX(
  post: { content?: string | null | undefined },
  options?: { components: {} }
) {
  try {
    // Generate a cache key based on content hash
    const cacheKey = getCacheKey(post?.content || "");

    // Check if we have a cached result
    const cached = getFromMdxCache(cacheKey);
    if (cached) {
      return cached;
    }

    const list: PluggableList = [
      // myRemarkPlugin,

      //@ts-ignore
      remarkGfm,
      //@ts-ignore
      remarkMath,
      remarkDirective,
      directiveAdapterPlugin,
    ];

    if (post.content?.includes(":::")) {
      list.unshift(remarkDirective);
      list.unshift(directiveAdapterPlugin);
    }

    if (post.content?.includes("```")) {
      const langs = extractLangsFromMDX(post.content);
      list.unshift([
        remarkShikiTwoslash,
        {
          theme,
          langs,
        },
      ]);
    }
    // Create the actual MDX parsing promise
    const parsePromise = (async () => {
      // Compile MDX to function body
      const code = String(
        await compile(post?.content || "", {
          remarkRehypeOptions: {
            allowDangerousHtml: true,
            footnoteLabel: '脚注',
          },
          outputFormat: "function-body",
          remarkPlugins: list,
          rehypePlugins: [
            [rehypeRaw, { passThrough: nodeTypes }],
            [rehypeKatex],
            withSlugs,
            withToc,
            withTocExport,
          ],
        })
      );

      // Run the compiled code
      const { default: MDXContent, ...rest } = await run(code, {
        ...runtime,
        baseUrl: import.meta.url,
      });

      // Return result in a format compatible with the original
      return {
        content: MDXContent,
        toc: rest.tableOfContents || [],
        components: { ...components, ...(options?.components || {}) },
      };
    })();

    const result = await parsePromise;

    // Cache the result
    setToMdxCache(cacheKey, result);
    return result;
  } catch (error) {
    console.error("MDX parsing error:", error);
    return { content: post.content, toc: [] };
  }
}
