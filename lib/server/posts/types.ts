import { Prisma } from "@/lib/prisma";
import { PaginateOptions } from "@/lib/paginator";
import type { PostVisibilityInput } from "./visibility";

export type PostWithRelations = Prisma.postsGetPayload<{
  include: {
    posts_category_links: {
      include: {
        categories: true;
      };
    };
    tags_posts_links: {
      include: {
        tags: true;
      };
    };
  };
}> & {
  toc?: Prisma.JsonValue;
};

// Prisma 类型扩展
declare global {
  namespace Prisma {
    interface postsCreateInput {
      toc?: { id: number }[];
    }
    interface postsUpdateInput {
      toc?: { id: number }[];
    }
  }
}

export type PostType =
  | "collection"
  | "normal"
  | "diary-collection"
  | "page"
  | "book"
  | "tool"
  | "database";

export type PostSortOption =
  | "updated_desc"
  | "updated_asc"
  | "created_desc"
  | "created_asc"
  | "id_desc"
  | "id_asc";

export type FeaturedFilterOption = "all" | "featured" | "normal";

export type getPostOptions = PaginateOptions & {
  tagId?: number;
  categoryId?: number;
  unCategorized?: boolean;
  protected?: PostVisibilityInput;
  includeHiddenCategories?: boolean;
  includeFeatured?: boolean;
  featured?: FeaturedFilterOption;
  sort?: PostSortOption;
  type?: PostType;
  search?: string;
};

export interface FindManyArgs {
  take?: number;
  skip?: number;
}

export type PostPayload = {
  type?: string;
  tags?: string[];
  id: string;
  content?: string;
  excerpt?: string;
  title?: string;
  changePhoto?: string;
  isProtected?: boolean;
  updated_at?: string;
  created_at?: string;
  categoryId?: string;
  cover_image_url?: string;
  slug?: string;
  toc?: string[];
  meta?: any;
};

export type CreatePostPayload = Omit<PostPayload, "id">;
