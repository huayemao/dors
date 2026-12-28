import Prose from "@/components/Base/Prose";
import { PostLangSync } from "@/components/Post/PostLangSync";
import { SITE_META } from "@/constants";
import {
  getOgLocale,
  getPostLang,
  getPostStrings,
} from "@/lib/isomorphic/postLocale";
import parseMDX from "@/lib/mdx/parseMDX";
import { getToolByIdOrSlug } from "@/lib/server/tools";
import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await props.params;
  const tool = await getToolByIdOrSlug(id);

  if (!tool) {
    return notFound();
  }
  if (tool.protected) {
    return redirect("/protected/" + tool.id);
  }

  const lang = getPostLang(tool.meta);
  const strings = getPostStrings(lang);
  const categoryName = tool.posts_category_links?.[0]?.categories?.name || "";
  const title = [tool.title, categoryName].filter(Boolean).join(" - ");
  const keywords = tool.tags_posts_links
    .map((l) => l.tags?.name || "")
    .concat([tool.title || "", categoryName, SITE_META.author.name])
    .filter(Boolean);

  return {
    title: lang ? { absolute: `${title} | ${strings.siteName}` } : title,
    description: tool.excerpt || undefined,
    abstract: tool.excerpt || undefined,
    keywords,
    openGraph: {
      locale: getOgLocale(lang),
      description: tool.excerpt || "",
    },
    ...(lang
      ? {
          other: {
            "content-language": lang,
          },
        }
      : {}),
  };
}

export default async function ToolDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const tool = await getToolByIdOrSlug(id);

  if (!tool) {
    return notFound();
  }

  const { content } = await parseMDX(tool);
  const lang = getPostLang(tool.meta);
  const categoryName = tool.posts_category_links?.[0]?.categories?.name;

  return (
    <article lang={lang} className="space-y-4">
      <PostLangSync lang={lang} />
      <header className="space-y-2 border-b border-muted-200 dark:border-muted-700 pb-4">
        <div className="flex items-center gap-2 text-xs text-muted-500 dark:text-muted-400">
          <Link href="/tools" className="hover:text-primary-500 transition-colors">
            小工具
          </Link>
          {categoryName && (
            <>
              <span>/</span>
              <span>{categoryName}</span>
            </>
          )}
        </div>
        <h1 className="text-2xl font-bold text-muted-800 dark:text-white">
          {tool.title}
        </h1>
        {tool.excerpt && (
          <p className="text-sm text-muted-500 dark:text-muted-400">
            {tool.excerpt}
          </p>
        )}
      </header>
      <Prose content={content} className="max-w-full" />
    </article>
  );
}
