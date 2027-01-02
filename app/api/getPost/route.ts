import { canAccessPost, getPost, getPostBySlug } from "@/lib/server/posts";
import { isAuthenticated } from "@/lib/server/isAuthenticated";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { url } = request;
  const searchParamsId = new URL(url).searchParams.get("id");
  if (!searchParamsId) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
  const id = parseInt(searchParamsId, 10);
  if (Number.isNaN(id)) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const post = await getPost(id);

  if (post && !canAccessPost(post, await isAuthenticated(request))) {
    return NextResponse.json({ error: "未登录或无权访问" }, { status: 401 });
  }

  return NextResponse.json(post);
}

export async function POST(request: NextRequest) {
  let body: { id?: number; slug?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const post = body.slug
    ? await getPostBySlug(body.slug)
    : body.id
      ? await getPost(Number(body.id))
      : null;

  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!canAccessPost(post, await isAuthenticated(request))) {
    return NextResponse.json({ error: "未登录或无权访问" }, { status: 401 });
  }

  return NextResponse.json(post);
}
