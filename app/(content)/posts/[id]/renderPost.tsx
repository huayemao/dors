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
import { getPostLang } from "@/lib/isomorphic/postLocale";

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

  if (post.type == "page") {
    const { content } = await parseMDX(post);
    const lang = getPostLang(post.meta);
    return (
      <>
        <PostLangSync lang={lang} />
        <Section variant="transparent" paddingBlock={10} paddingInline={6}>
          <Center axis="horizontal">
            <VStack width="100%" maxWidth={1040}>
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
      <Post data={post} relatedPosts={posts} books={books} />
      <Footer />
    </>
  );
}
