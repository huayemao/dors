
import { SITE_META } from "@/constants";
import { getPost, getPostBySlug, getPostIds, getRelatedPosts } from "@/lib/server/posts";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { renderPost } from "./renderPost";
import { getPostByIdOrSlug } from "@/lib/server/service/post";
import { getBooksByPostId } from "@/lib/server/service/book";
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
  const posts = await getPostIds({ protected: false });
  const allPostIds = posts.map((post) => ({
    id: String(post.id),
  }));
  const params =
    process.env.OUTPUT_MODE === "export" ? allPostIds : allPostIds.slice(0, 8);
  return params;
}

export async function generateMetadata(
  props: {
    params: Promise<{ id: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  // read route params
  const idOrSlug = params.id;
  const post = await getPostByIdOrSlug(idOrSlug);

  if (!post || !post.content) {
    return notFound();
  }
  // 写在这里是故意的，这里写了，page 中就需要写，而也能实现跳转
  if (post.protected) {
    return redirect("/protected/" + idOrSlug);
  }

  const abstract = post.excerpt;
  const books = await getBooksByPostId(post.id);
  const bookTitles = books.map((book) => book.title).filter(Boolean) as string[];
  const categoryName = post.posts_category_links?.[0]?.categories?.name || "";

  const title = [post.title, ...bookTitles, categoryName]
    .filter(Boolean)
    .join(" - ");

  const headerRegex = /^(?!\s)(#{1,6})(.*)/gm;
  const headers =
    post.content!.match(headerRegex)?.map((e) => e.replace(/^(#+\s+)/, "")) ||
    [];

  const keywords = post.tags
    .map((e) => e?.name || "")
    .concat([post.title || "", ...bookTitles, categoryName])
    .concat(SITE_META.author.name)
    .concat(headers)
    .filter((e) => !!e);

  const coverImageUrl = (post.cover_image as any)?.src?.large || '/img/sprout.svg';
  const smallImage = (post.cover_image as any)?.dataURLs?.small;
  const lang = getPostLang(post.meta);
  const strings = getPostStrings(lang);

  return {
    title: lang ? { absolute: `${title} | ${strings.siteName}` } : title,
    description: abstract,
    abstract: abstract,
    keywords,
    alternates: {
      canonical: post.slug ? `/${post.slug}` : `/posts/${post.id}`,
    },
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
  if (!params.id) {
    return;
  }

  const idOrSlug = params.id;
  let post;

  if (!Number.isNaN(parseInt(idOrSlug))) {
    post = await getPost(parseInt(idOrSlug));
  } else {
    post = await getPostBySlug(idOrSlug);
  }

  if (!post) {
    return notFound();
  }

  if (post.protected) {
    return redirect("/protected/" + idOrSlug);
  }

  return await renderPost(post);
}


