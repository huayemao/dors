import { notFound, redirect } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";

import parseMDX from "@/lib/mdx/parseMDX";
import { getPost, getRelatedPosts } from "@/lib/server/posts";
import { getBooksByPostId } from "@/lib/server/service/book";
import Prose from "@/components/Base/Prose";
import { Footer } from "@/components/Footer";
import Post from "@/components/Post";
import { PostLangSync } from "@/components/Post/PostLangSync";
import { DatabaseView } from "@/components/Database/DatabaseView";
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

  return (
    <>
      <Post data={post} relatedPosts={posts} books={books} canEdit={isAdmin} />
      <Footer />
    </>
  );
}
