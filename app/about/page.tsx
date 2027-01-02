import { AppShell } from "@astryxdesign/core/AppShell";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import Post from "@/components/Post";
import { CategoriesContextProvider } from "@/contexts/categories";
import { getAllCategories } from "@/lib/server/categories";
import { getFeaturedPostIds, getPost, getRelatedPosts } from "@/lib/server/posts";
import { getResourceItems } from "@/lib/server/resource";
import { getBooksByPostId } from "@/lib/server/services/books";

export default async function About() {
  const [postIds, categories, resourceItems] = await Promise.all([
    getFeaturedPostIds(),
    getAllCategories({ includeHidden: true }),
    getResourceItems(),
  ]);

  const post = postIds[0] ? await getPost(postIds[0]) : null;
  const [posts, books] = post
    ? await Promise.all([
        getRelatedPosts(post, { limit: 6 }),
        getBooksByPostId(post.id),
      ])
    : [[], []];

  return (
    <CategoriesContextProvider Categories={categories}>
      <AppShell
        height="auto"
        variant="section"
        contentPadding={0}
        topNav={<Nav resourceItems={resourceItems} />}
      >
        <Post data={post} relatedPosts={posts} books={books} />
        <Footer />
      </AppShell>
    </CategoriesContextProvider>
  );
}
