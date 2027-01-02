import { canAccessPost, getPost, getPostBySlug } from "@/lib/server/posts";
import { isAuthenticated } from "@/lib/server/isAuthenticated";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/server/http";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const id = parsePositiveInt(request.nextUrl.searchParams.get("id"));
  if (!id) {
    return jsonError("无效的文章 ID", 400);
  }

  const post = await getPost(id);
  if (post && !canAccessPost(post, await isAuthenticated(request))) {
    return jsonError("未登录或无权访问", 401);
  }

  return jsonOk(post);
}

export async function POST(request: NextRequest) {
  let body: { id?: number | string; slug?: string } = {};
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsedId = parsePositiveInt(body.id);
  const post = body.slug
    ? await getPostBySlug(body.slug)
    : parsedId
      ? await getPost(parsedId)
      : null;

  if (!post) {
    return jsonError("Not found", 404);
  }

  if (!canAccessPost(post, await isAuthenticated(request))) {
    return jsonError("未登录或无权访问", 401);
  }

  return jsonOk(post);
}
