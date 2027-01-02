import { notFound, redirect } from "next/navigation";
import type { Prisma } from "@/lib/prisma";

/**
 * Canonical post visibility policy.
 * - "public": only non-protected posts (`protected: false`) — the safe default everywhere
 * - "protected": only protected posts (`protected: true`)
 * - "all": both public and protected posts (explicit opt-in, e.g. authenticated admin/search)
 */
export type PostVisibility = "public" | "protected" | "all";

/**
 * Accepts either the canonical `PostVisibility` or the legacy `protected` option (`boolean | "all"`).
 */
export type PostVisibilityInput = PostVisibility | boolean | undefined;

/**
 * Normalize any visibility / `protected` input into a canonical `PostVisibility`.
 * Always defaults to `"public"` when omitted.
 */
export function resolvePostVisibility(
  input?: PostVisibilityInput
): PostVisibility {
  if (input === "all") return "all";
  if (input === true || input === "protected") return "protected";
  return "public";
}

/**
 * Build a Prisma `posts` where fragment enforcing the requested visibility.
 */
export function postVisibilityWhere(
  input?: PostVisibilityInput
): Prisma.postsWhereInput {
  const visibility = resolvePostVisibility(input);
  if (visibility === "all") return {};
  return { protected: visibility === "protected" };
}

/**
 * Build a Prisma `tags` where fragment so public queries never leak tags
 * that are only attached to protected posts.
 */
export function tagVisibilityWhere(
  input?: PostVisibilityInput
): Prisma.tagsWhereInput {
  const visibility = resolvePostVisibility(input);
  if (visibility === "all") return {};
  return {
    tags_posts_links: {
      some: {
        posts: {
          protected: visibility === "protected",
        },
      },
    },
  };
}

/**
 * Build a Prisma relation filter for counting normal posts under a category.
 */
export function categoryPostCountWhere(input?: PostVisibilityInput) {
  return {
    posts: {
      type: "normal",
      ...postVisibilityWhere(input),
    },
  };
}

/**
 * Check whether a requester may access a given post in API routes.
 */
export function canAccessPost(
  post: { protected?: boolean | null } | null | undefined,
  isAuth: boolean
): boolean {
  if (!post) return false;
  return !post.protected || isAuth;
}

/**
 * Public page guard for Next.js Server Components / `generateMetadata`.
 * - Missing post -> `notFound()`
 * - Protected post -> `redirect("/protected/...")`
 * - Public post -> returns the narrowed non-null post
 */
export function guardPublicPostOrRedirect<
  T extends { id: number; protected?: boolean | null },
>(
  post: T | null | undefined,
  options?: {
    redirectId?: string | number;
    requireContent?: boolean;
  }
): T {
  if (!post) {
    return notFound();
  }
  if (
    options?.requireContent &&
    !(post as { content?: string | null }).content
  ) {
    return notFound();
  }
  if (post.protected) {
    const target = options?.redirectId ?? post.id;
    return redirect(`/protected/${target}`);
  }
  return post;
}
