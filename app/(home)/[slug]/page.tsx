import Prose from "@/components/Base/Prose";
import { Footer } from "@/components/Footer";
import Post from "@/components/Post";
import { SITE_META } from "@/constants";
import { getPost, getPostBySlug, getPostIds } from "@/lib/server/posts";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { PostLangSync } from "@/components/Post/PostLangSync";
import {
  getOgLocale,
  getPostLang,
  getPostStrings,
} from "@/lib/isomorphic/postLocale";
import { isBuildPhase } from "@/lib/prisma";

export const revalidate = 36000;

export async function generateStaticParams() {
  if (isBuildPhase) {
    return [];
  }
  const posts = await getPostIds({ protected: false, type: "page" });
  const allPostIds = posts.map((post) => ({
    id: String(post.id),
  }));
  const params =
    process.env.OUTPUT_MODE === "export" ? allPostIds : allPostIds.slice(0, 8);
  return params;
}

export async function generateMetadata(
  props: {
    params: Promise<{ slug: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  // read route params
  const slug = params.slug;
  const post = await getPostBySlug(slug);

  if (!post || !post.content) {
    return notFound();
  }

  // 写在这里是故意的，这里写了，page 中就需要写，而也能实现跳转
  if (post.protected) {
    return redirect("/protected/" + post.id);
  }
  const abstract = post.excerpt;

  const headerRegex = /^(?!\s)(#{1,6})(.*)/gm;
  const headers =
    post.content!.match(headerRegex)?.map((e) => e.replace(/^(#+\s+)/, "")) ||
    [];

  const keywords = post.tags
    .map((e) => e?.name || "")
    .concat([post.title || ""])
    .concat(SITE_META.author.name)
    .concat(headers)
    .filter((e) => !!e);

  const coverImageUrl = (post.cover_image as any)?.src?.large || '/img/covers/cover-1.svg';
  const smallImage = (post.cover_image as any)?.dataURLs?.small;
  const lang = getPostLang(post.meta);
  const strings = getPostStrings(lang);

  return {
    title: lang
      ? { absolute: `${post.title} | ${strings.siteName}` }
      : `${post.title}`,
    description: abstract,
    abstract: abstract,
    keywords,
    openGraph: {
      locale: getOgLocale(lang),
      description: abstract || "",
      images: [
        SITE_META.url +
          "/_next/image?url=" +
          encodeURIComponent(coverImageUrl) +
          "&w=384&q=75",
        smallImage,
      ].filter(Boolean),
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

export default async function page(props) {
  const params = await props.params;

  const slug = params.slug;

  if (!slug) {
    return notFound();
  }

  const post = await getPostBySlug(slug);

  if (!post) {
    return notFound();
  }
  if (post.type.includes("collection")) {
    return redirect("/notes/" + params.id);
  }

  const lang = getPostLang(post.meta);

  return (
    <div lang={lang}>
      <PostLangSync lang={lang} />
      <section className="container mx-auto py-16 px-6">
        <Prose content={post.content} className="max-w-full" />
      </section>
      {/* 这里只是为了能在 mdx 中动态使用这个  class ... */}
      <div className="lg:grid-cols-4"></div>
    </div>
  );
}
