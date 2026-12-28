import { ClientOnly } from "@/components/ClientOnly";
import PostEditor from "@/components/PostEditor";

export default async function CreatePostPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;

  return (
    <ClientOnly>
      <PostEditor
        post={null}
        basePath="/admin/posts/create"
        defaultType={type}
      />
    </ClientOnly>
  );
}
