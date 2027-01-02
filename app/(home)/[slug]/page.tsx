import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";

import Prose from "@/components/Base/Prose";
import { JsonLd } from "@/components/Base/JsonLd";
import { PostLangSync } from "@/components/Post/PostLangSync";
import { DatabaseView } from "@/components/Database/DatabaseView";
import { isServerAuthenticated } from "@/lib/server/auth/credentials";
import { SITE_META } from "@/constants";
import parseMDX from "@/lib/mdx/parseMDX";
import { getPostBySlug, getPostIds } from "@/lib/server/posts";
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

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const slug = params.slug;
  const post = await getPostBySlug(slug);

  if (!post || !post.content) {
    return notFound();
  }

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

  const coverImageUrl =
    (post.cover_image as any)?.src?.large || "/img/covers/cover-1.svg";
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
    alternates: {
      canonical: `/${post.slug || slug}`,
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

export default async function page(props: {
  params: Promise<{ slug: string; id?: string }>;
}) {
  const params = await props.params;
  const slug = params.slug;

  if (!slug) {
    return notFound();
  }

  const post = await getPostBySlug(slug);

  if (!post) {
    return notFound();
  }
  if (post.protected) {
    return redirect("/protected/" + post.id);
  }
  if (post.type.includes("collection")) {
    return redirect("/notes/" + post.id);
  }

  const lang = getPostLang(post.meta);
  const canonicalUrl = `${SITE_META.url}/${post.slug || slug}`;
  const publishedDate = post.published_at || post.created_at;
  const modifiedDate = post.updated_at || post.created_at;
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: post.title || undefined,
        description: post.excerpt || undefined,
        url: canonicalUrl,
        inLanguage: lang || "zh-CN",
        ...(publishedDate ? { datePublished: new Date(publishedDate).toISOString() } : {}),
        ...(modifiedDate ? { dateModified: new Date(modifiedDate).toISOString() } : {}),
        isPartOf: { "@id": `${SITE_META.url}/#website` },
        author: { "@id": `${SITE_META.url}/#person` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "首页",
            item: SITE_META.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: post.title || slug,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  if (post.type === "database") {
    const isAdmin = await isServerAuthenticated();
    const category = post.posts_category_links?.[0]?.categories || null;
    return (
      <>
        <JsonLd data={pageJsonLd} />
        <PostLangSync lang={lang} />
        <Section variant="transparent" paddingBlock={8} paddingInline={4}>
          <Center axis="horizontal">
            <VStack width="100%" maxWidth={1280} className="min-w-0">
              <DatabaseView
                postId={post.id}
                title={post.title}
                excerpt={post.excerpt}
                coverImage={post.cover_image}
                category={category ? { id: category.id, name: category.name } : null}
                updatedAt={post.updated_at}
                tags={(post.tags || [])
                  .filter((t): t is NonNullable<typeof t> => Boolean(t))
                  .map((t) => ({ id: t.id, name: t.name }))}
                initialContent={post.content || ""}
                canEdit={isAdmin}
              />
            </VStack>
          </Center>
        </Section>
      </>
    );
  }

  const { content } = await parseMDX(post);

  return (
    <>
      <JsonLd data={pageJsonLd} />
      <PostLangSync lang={lang} />
      <Section variant="transparent" paddingBlock={10} paddingInline={6}>
        <Center axis="horizontal">
          <VStack width="100%" maxWidth={1280}>
            <Prose content={content} className="max-w-full" />
          </VStack>
        </Center>
      </Section>
      <VStack className="lg:grid-cols-4 hidden" />
    </>
  );
}
