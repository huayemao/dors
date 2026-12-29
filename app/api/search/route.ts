import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { isAuthenticated } from "@/lib/server/isAuthenticated";

interface PostResult {
  id: number;
  title: string | null;
  slug: string | null;
  type?: string;
}

interface TagResult {
  id: number;
  name: string | null;
}

interface SearchResponse {
  posts: PostResult[];
  tags: TagResult[];
  error?: string;
}

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids");
    const q = (searchParams.get("q") || "").trim();
    const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 20, 1), 50);
    const isAuth = isAuthenticated(request);

    if (idsParam) {
      const ids = Array.from(
        new Set(
          idsParam
            .split(",")
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => Number.isFinite(n) && n > 0)
        )
      );

      if (ids.length === 0) {
        return Response.json({ posts: [] });
      }

      const found = await prisma.posts.findMany({
        where: {
          id: { in: ids },
          ...(isAuth ? {} : { protected: false }),
        },
        select: {
          id: true,
          title: true,
          slug: true,
          type: true,
        },
      });

      const byId = new Map(found.map((p) => [p.id, p]));
      const ordered = ids.map((id) => byId.get(id)).filter(Boolean);
      return Response.json({ posts: ordered });
    }

    const numericId = /^\d+$/.test(q) ? parseInt(q, 10) : null;

    const posts = await prisma.posts.findMany({
      where: {
        ...(isAuth ? {} : { protected: false }),
        ...(q
          ? {
              OR: [
                ...(numericId ? [{ id: numericId }] : []),
                { title: { contains: q } },
                { slug: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { updated_at: "desc" },
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        type: true,
      },
    });

    return Response.json({ posts });
  } catch (error) {
    console.error("Search GET route error:", error);
    return Response.json(
      { error: "查询文章失败，请稍后再试" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const { q } = await request.json();

    if (!q || typeof q !== "string") {
      return Response.json({ error: "Missing search query" }, { status: 400 });
    }

    const results: SearchResponse = {
      posts: [],
      tags: [],
    };

    const isAuth = isAuthenticated(request);
    results.posts = await prisma.posts.findMany({
      where: {
        ...(isAuth ? {} : { protected: false }),
        OR: [{ title: { contains: q } }, { content: { contains: q } }],
      },
      select: {
        id: true,
        title: true,
        slug: true,
      },
    });

    results.tags = await prisma.tags.findMany({
      where: {
        name: {
          contains: q,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    return Response.json(results);
  } catch (error) {
    console.error("Search route error:", error);
    return Response.json({ error: "搜索失败，请稍后再试" }, { status: 500 });
  }
}
