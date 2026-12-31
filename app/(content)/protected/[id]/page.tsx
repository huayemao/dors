import { getPostByIdOrSlug } from "@/lib/server/posts";
import { notFound } from "next/navigation";
import { renderPost } from "../../posts/[id]/renderPost";

export default async function page(props: {
  params: Promise<{ id?: string }>;
}) {
  const params = await props.params;
  if (!params.id) {
    return notFound();
  }

  const post = await getPostByIdOrSlug(params.id);

  if (!post) {
    return notFound();
  }

  return await renderPost(post);
}
