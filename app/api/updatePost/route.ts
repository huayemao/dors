import { getPost, readPostFormData, updatePost } from "@/lib/server/posts";
import { revalidatePostChange } from "@/lib/server/cache";
import {
  jsonError,
  jsonOk,
  parsePositiveInt,
  parseProtectedFlag,
  redirectSeeOther,
} from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const {
      id,
      content,
      excerpt,
      title,
      changePhoto,
      protectedStr,
      updated_at,
      created_at,
      category_id,
      tags,
      cover_image_url,
      type,
      slug,
      toc,
      meta,
    } = readPostFormData(formData);

    const postId = parsePositiveInt(id);
    if (!postId) {
      return jsonError("无效的文章 ID", 400);
    }

    const post = await getPost(postId);
    if (!post) {
      return jsonError("文章不存在", 404);
    }

    let parsedMeta: any = undefined;
    if (meta) {
      try {
        parsedMeta = JSON.parse(meta);
      } catch {
        return jsonError("Invalid JSON format in meta field", 400);
      }
    }

    const res = await updatePost(post, {
      tags,
      id: String(postId),
      type,
      slug,
      content,
      excerpt,
      title,
      changePhoto,
      isProtected: parseProtectedFlag(protectedStr),
      updated_at,
      created_at,
      categoryId: category_id,
      cover_image_url,
      toc,
      meta: parsedMeta,
    });

    await revalidatePostChange({
      id: res.id,
      type: res.type ?? post.type,
      slug: res.slug,
      prevSlug: post.slug,
      isProtected: res.protected,
      wasProtected: post.protected,
    });

    if (request.headers.get("accept") === "application/json") {
      return jsonOk({ success: true, data: res });
    }

    return redirectSeeOther(request, `/posts/${postId}`);
  } catch (error) {
    console.error("Failed to update post:", error);
    return jsonError("更新文章失败，请稍后再试", 500);
  }
}
