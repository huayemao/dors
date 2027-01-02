import { createPost, readPostFormData } from "@/lib/server/posts";
import { revalidatePostChange } from "@/lib/server/cache";
import {
  jsonError,
  parseProtectedFlag,
  redirectSeeOther,
} from "@/lib/server/http";
import { markdownExcerpt } from "@/lib/isomorphic/getExcerpt";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const {
      content,
      excerpt,
      title,
      protectedStr,
      category_id: categoryId,
      tags,
      type,
      toc,
      cover_image_url,
    } = readPostFormData(formData);

    const post = await createPost({
      type: type!,
      content,
      excerpt: excerpt ?? (await markdownExcerpt(content)),
      title,
      categoryId,
      tags,
      cover_image_url,
      isProtected: parseProtectedFlag(protectedStr),
      toc,
    });

    await revalidatePostChange({
      id: post.id,
      type: post.type,
      slug: post.slug,
      isProtected: post.protected,
    });

    return redirectSeeOther(request, `/posts/${post.id}`);
  } catch (error) {
    console.error("Failed to create post:", error);
    return jsonError("创建文章失败，请稍后再试", 500);
  }
}
