import { notFound, redirect } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";

import parseMDX from "@/lib/mdx/parseMDX";
import { getPost, getRelatedPosts } from "@/lib/server/posts";
import { getBooksByPostId } from "@/lib/server/services/books";
import Prose from "@/components/Base/Prose";
import { JsonLd } from "@/components/Base/JsonLd";
import { Footer } from "@/components/Footer";
import Post from "@/components/Post";
import { PostLangSync } from "@/components/Post/PostLangSync";
import { DatabaseView } from "@/components/Database/DatabaseView";
import { SITE_META } from "@/constants";
import { getPostLang } from "@/lib/isomorphic/postLocale";
import { isServerAuthenticated } from "@/lib/server/auth/credentials";

const isNoteCollection = (str: any) => {
  try {
    if (typeof str != "string") {
      return false;
    }
    const obj = JSON.parse(str);
    if (obj[0].content) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

export async function renderPost(post: Awaited<ReturnType<typeof getPost>>) {
  if (!post) {
    return notFound();
  }
  if (post.type.includes("collection") || isNoteCollection(post.content)) {
    return redirect("/notes/" + post.id);
  }

  const isAdmin = await isServerAuthenticated();

  if (post.type === "database") {
    const lang = getPostLang(post.meta);
    const category = post.posts_category_links?.[0]?.categories || null;
    return (
      <>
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
        <Footer />
      </>
    );
  }

  if (post.type == "page") {
    const { content } = await parseMDX(post);
    const lang = getPostLang(post.meta);
    return (
      <>
        <PostLangSync lang={lang} />
        <Section variant="transparent" paddingBlock={10} paddingInline={6}>
          <Center axis="horizontal">
            <VStack width="100%" maxWidth={1280}>
              <Prose content={content} className="max-w-full" />
            </VStack>
          </Center>
        </Section>
        <VStack className="lg:grid-cols-4 hidden" />
        <Footer />
      </>
    );
  }

  const [posts, books] = await Promise.all([
    getRelatedPosts(post, { limit: 6 }),
    getBooksByPostId(post.id),
  ]);

  const lang = getPostLang(post.meta);
  const category = post.posts_category_links?.[0]?.categories || null;
  const canonicalUrl = `${SITE_META.url}${post.slug ? `/${post.slug}` : `/posts/${post.id}`}`;
  const coverImage = (post.cover_image as any)?.src?.large || undefined;
  const publishedDate = post.published_at || post.created_at;
  const modifiedDate = post.updated_at || post.created_at;
  const tagNames = (post.tags || [])
    .map((t) => t?.name)
    .filter((name): name is string => Boolean(name));

  const postJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title || undefined,
        description: post.excerpt || undefined,
        url: canonicalUrl,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        inLanguage: lang || "zh-CN",
        ...(coverImage ? { image: [coverImage] } : {}),
        ...(publishedDate ? { datePublished: new Date(publishedDate).toISOString() } : {}),
        ...(modifiedDate ? { dateModified: new Date(modifiedDate).toISOString() } : {}),
        ...(category?.name ? { articleSection: category.name } : {}),
        ...(tagNames.length > 0 ? { keywords: tagNames.join(", ") } : {}),
        author: {
          "@type": "Person",
          "@id": `${SITE_META.url}/#person`,
          name: SITE_META.author.name,
          url: SITE_META.author.url,
        },
        publisher: {
          "@type": "Person",
          "@id": `${SITE_META.url}/#person`,
          name: SITE_META.author.name,
          url: SITE_META.author.url,
        },
        isPartOf: { "@id": `${SITE_META.url}/#website` },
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
          ...(category?.id && category?.name
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: category.name,
                  item: `${SITE_META.url}/categories/${category.id}`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: post.title || `文章 #${post.id}`,
                  item: canonicalUrl,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: post.title || `文章 #${post.id}`,
                  item: canonicalUrl,
                },
              ]),
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={postJsonLd} />
      <Post data={post} relatedPosts={posts} books={books} canEdit={isAdmin} />
      <Footer />
    </>
  );
}
