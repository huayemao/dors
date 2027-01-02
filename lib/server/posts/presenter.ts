import type {
  GardenFeedCategory,
  GardenFeedPost,
} from "@/app/(home)/HomeGardenFeed";
import { getDateString } from "@/lib/utils";

/**
 * Strip markdown/HTML syntax into a clean single-line excerpt for cards & previews.
 */
export function stripPlainExcerpt(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[.*?\]\(.*?\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*`~\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Format a post's created/updated timestamp into a human-readable Chinese label.
 */
export function formatPostDateLabel(post: {
  created_at?: Date | null;
  updated_at?: Date | null;
}): string {
  if (!post.updated_at) return "";
  const isFirstCreated =
    post.updated_at?.toString() === post.created_at?.toString();
  return `${isFirstCreated ? "创建于 " : "更新于 "}${getDateString(
    post.updated_at
  )}`;
}

/**
 * Normalize a processed post record into the `GardenFeedPost` card view-model.
 */
export function toGardenFeedPost(post: any): GardenFeedPost {
  const firstCat = post.posts_category_links?.[0]?.categories || null;
  const postTags = (post.tags || [])
    .filter((t: any): t is { id: number; name: string } =>
      Boolean(t && t.id && t.name)
    )
    .map((t: any) => ({ id: t.id, name: t.name }));

  return {
    id: post.id,
    title: post.title || "未命名文章",
    excerpt: stripPlainExcerpt(post.excerpt) || stripPlainExcerpt(post.content),
    coverSrc: post.cover_image || post.url,
    blurDataURL: post.blurDataURL,
    dateLabel: formatPostDateLabel(post),
    categoryId: firstCat?.id ?? null,
    categoryName: firstCat?.name ?? null,
    tags: postTags,
  };
}

export function toGardenFeedPosts(posts: any[]): GardenFeedPost[] {
  return posts.map(toGardenFeedPost);
}

/**
 * Normalize visible categories into `GardenFeedCategory` showcase cards,
 * falling back to the latest post cover in each category when no explicit cover is set.
 */
export function toGardenFeedCategories(
  categories: Array<{
    id: number;
    name?: string | null;
    hidden?: boolean;
    postCount?: number;
    meta?: { description?: string; coverImage?: string } | null;
  }>,
  posts: any[] = []
): GardenFeedCategory[] {
  const visibleCategories = categories.filter((cat) => !cat.hidden);

  const latestCoverByCategory = new Map<number, any>();
  for (const post of posts) {
    const catId = post.posts_category_links?.[0]?.categories?.id;
    if (catId && !latestCoverByCategory.has(catId)) {
      const cover = post.cover_image || post.url;
      if (cover) {
        latestCoverByCategory.set(catId, cover);
      }
    }
  }

  return visibleCategories.map((cat) => ({
    id: cat.id,
    name: cat.name || "未分类",
    description: cat.meta?.description || "",
    coverSrc:
      cat.meta?.coverImage ||
      latestCoverByCategory.get(cat.id) ||
      `/img/covers/cover-${(Math.abs(cat.id) % 6) + 1}.svg`,
    postCount: cat.postCount || 0,
  }));
}
