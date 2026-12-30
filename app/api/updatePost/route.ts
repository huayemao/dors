import { getPost, updatePost } from "@/lib/server/posts";
import { revalidateHomePage } from "@/lib/server/retalidate";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { readPostFormData } from "./readPostFormData";

export async function POST(request: Request) {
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



  if (Number.isNaN(parseInt(id as string))) {
    return new NextResponse(
      JSON.stringify({
        success: false,
      }),
      {
        status: 400,
      }
    );
  }

  // todo: 判断 tags 是否已经存在？ 总都得先查询一下 post 的

  const post = await getPost(parseInt(id as string));

  if (!post) {
    return new NextResponse(
      JSON.stringify({
        success: false,
      }),
      {
        status: 404,
      }
    );
  }

  let parsedMeta: any = undefined;
  if (meta) {
    try {
      parsedMeta = JSON.parse(meta);
    } catch {
      return new NextResponse(
        JSON.stringify({ success: false, error: "Invalid JSON format in meta field" }),
        { status: 400 }
      );
    }
  }

  const res = await updatePost(post, {
    tags,
    id: id!,
    type: type,
    slug,
    content,
    excerpt,
    title,
    changePhoto,
    isProtected: protectedStr
      ? protectedStr === "on"
        ? true
        : false
      : undefined,
    updated_at,
    created_at,
    categoryId: category_id,
    cover_image_url,
    toc,
    meta: parsedMeta,
  });

  await revalidateHomePage(res.id);
  await revalidateTag('posts',  { expire: 0 })

  if (post.type === "diary-collection") {
    await revalidateTag("diary-posts",  { expire: 0 });
  }

  if (post.protected) {
    revalidatePath("/protected/" + post.id);
    revalidatePath("/(content)/protected/" + post.id);
  }
  else {
    revalidatePath("/posts/" + post.id);
    revalidatePath("/(content)/posts/" + post.id);
  }

  if (post.slug) {
    revalidatePath("/" + post.slug);
  }
  if (res.slug && res.slug !== post.slug) {
    revalidatePath("/" + res.slug);
  }


  if (request.headers.get("accept") === "application/json") {
    return new NextResponse(
      JSON.stringify({
        success: true,
        data: res,
      }),
      {
        status: 200,
      }
    );
  }

  const origin = request.headers.get("Origin");

  const path = new URL(("/posts/" + id) as string, origin || request.url);

  return NextResponse.redirect(path, 303);
}

