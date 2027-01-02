import { revalidatePath, revalidateTag } from "next/cache";
import { POSTS_COUNT_PER_PAGE } from "@/constants";
import prisma from "@/lib/prisma";
import { getHiddenCategoryIds } from "@/lib/server/services/categories";
import { postVisibilityWhere } from "@/lib/server/posts/visibility";

export const CACHE_TAGS = {
  POSTS: "posts",
  CATS: "cats",
  ALL_CATS: "all_cats",
  TAGS: "tags",
  DIARIES: "diary-posts",
  ACTIVITY_CARDS: "activity_cards",
  setting: (key: string) => `settings_${key}`,
} as const;

export async function revalidateHomePage(postId?: number) {
  if (postId !== undefined) {
    const hiddenCategoryIds = await getHiddenCategoryIds();
    const firstPagePosts = await prisma.posts.findMany({
      select: { id: true },
      where: {
        ...postVisibilityWhere("public"),
        posts_category_links: {
          none: {
            category_id: { in: hiddenCategoryIds },
          },
        },
      },
      take: POSTS_COUNT_PER_PAGE,
      orderBy: { updated_at: "desc" },
    });

    if (!firstPagePosts.some((p) => p.id === postId)) {
      return;
    }
  }

  await revalidateTag(CACHE_TAGS.POSTS, { expire: 0 });
  revalidatePath("/(home)", "page");
  revalidatePath("/", "page");
}

export interface RevalidatePostChangeInput {
  id: number;
  type?: string | null;
  slug?: string | null;
  prevSlug?: string | null;
  isProtected?: boolean | null;
  wasProtected?: boolean | null;
}

/**
 * Unified cache invalidation after creating or updating a post.
 * Handles both public and protected paths (including transitions between them),
 * old & new slugs, diary collections, and homepage listing.
 */
export async function revalidatePostChange({
  id,
  type,
  slug,
  prevSlug,
  isProtected,
  wasProtected,
}: RevalidatePostChangeInput) {
  await revalidateTag(CACHE_TAGS.POSTS, { expire: 0 });
  await revalidateHomePage(id);

  if (type === "diary-collection") {
    await revalidateTag(CACHE_TAGS.DIARIES, { expire: 0 });
  }

  if (isProtected || wasProtected) {
    revalidatePath(`/protected/${id}`);
    revalidatePath(`/(content)/protected/${id}`);
  }
  if (!isProtected || !wasProtected) {
    revalidatePath(`/posts/${id}`);
    revalidatePath(`/(content)/posts/${id}`);
  }

  if (prevSlug) {
    revalidatePath(`/${prevSlug}`);
  }
  if (slug && slug !== prevSlug) {
    revalidatePath(`/${slug}`);
  }
}

export async function revalidateCategoryChange(categoryId?: number) {
  await revalidateTag(CACHE_TAGS.CATS, { expire: 0 });
  await revalidateTag(CACHE_TAGS.ALL_CATS, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/admin/categories");
  if (categoryId) {
    revalidatePath(`/categories/${categoryId}`);
  }
}

export async function revalidateTagChange(tagId?: number) {
  await revalidateTag(CACHE_TAGS.TAGS, { expire: 0 });
  revalidatePath("/admin/tags");
  revalidatePath("/tags");
  if (tagId) {
    revalidatePath(`/tags/${tagId}`);
  }
}

export async function revalidateSettingChange(key: string) {
  await revalidateTag(CACHE_TAGS.setting(key), { expire: 0 });
  await revalidateTag(key, { expire: 0 });
  if (key === CACHE_TAGS.ACTIVITY_CARDS) {
    revalidatePath("/");
  }
}
