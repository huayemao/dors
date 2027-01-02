import prisma from "@/lib/prisma";
import { postVisibilityWhere } from "@/lib/server/posts/visibility";

export async function getTools() {
  return prisma.posts.findMany({
    where: {
      type: "tool",
      ...postVisibilityWhere("public"),
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      meta: true,
      updated_at: true,
      created_at: true,
      cover_image: true,
      posts_category_links: {
        include: {
          categories: true,
        },
      },
      tags_posts_links: {
        include: {
          tags: true,
        },
      },
    },
    orderBy: {
      updated_at: "desc",
    },
  });
}

export async function getToolByIdOrSlug(idOrSlug: string) {
  const isNumeric = /^\d+$/.test(idOrSlug);
  return prisma.posts.findFirst({
    where: isNumeric
      ? { id: parseInt(idOrSlug, 10), type: "tool" }
      : { slug: idOrSlug, type: "tool" },
    include: {
      posts_category_links: {
        include: {
          categories: true,
        },
      },
      tags_posts_links: {
        include: {
          tags: true,
        },
      },
    },
  });
}

export function groupToolsByCategory(tools: Awaited<ReturnType<typeof getTools>>) {
  const map = new Map<string, typeof tools>();
  for (const tool of tools) {
    const categoryName =
      tool.posts_category_links?.[0]?.categories?.name || "未分类";
    if (!map.has(categoryName)) {
      map.set(categoryName, []);
    }
    map.get(categoryName)!.push(tool);
  }
  return Array.from(map.entries());
}
