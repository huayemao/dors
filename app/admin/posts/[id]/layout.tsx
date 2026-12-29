import { notFound } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { PostContextProvider } from "@/contexts/post";
import { getPost } from "@/lib/server/posts";

export const dynamic = "force-dynamic";

export default async function PostEditorLayout(props: {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}) {
  const params = await props.params;

  if (!params.id || Number.isNaN(parseInt(params.id))) {
    return notFound();
  }

  const post = await getPost(parseInt(params.id, 10));

  if (!post) {
    return notFound();
  }

  return (
    <Section variant="transparent" paddingBlock={4} paddingInline={4}>
      <PostContextProvider post={post}>{props.children}</PostContextProvider>
    </Section>
  );
}
