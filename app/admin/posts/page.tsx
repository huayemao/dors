import { Suspense } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Center } from "@astryxdesign/core/Center";
import { POSTS_COUNT_PER_PAGE } from "@/constants";
import {
  getPosts,
  getPostCount,
  getFeaturedPostIds,
  type getPostOptions,
  type PostSortOption,
  type FeaturedFilterOption,
  type PostType,
} from "@/lib/server/posts";
import { getAllCategories } from "@/lib/server/categories";
import { PaginateOptions } from "@/lib/paginator";
import Pagination from "@/components/Pagination";
import { PostsTable, type AdminPostRow } from "./PostsTable";
import { PostTypeTabs } from "./PostTypeTabs";
import { PostFilters } from "./PostFilters";

const VALID_SORTS = new Set<PostSortOption>([
  "updated_desc",
  "updated_asc",
  "created_desc",
  "created_asc",
  "id_desc",
  "id_asc",
]);

type SearchParams = Promise<
  PaginateOptions & {
    search?: string;
    type?: string;
    category?: string;
    protected?: string;
    featured?: string;
    sort?: string;
  }
>;

export default async function PostsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const activeType = searchParams.type || "all";
  const activeCategory = searchParams.category || "all";
  const activeProtected =
    searchParams.protected === "public" || searchParams.protected === "protected"
      ? searchParams.protected
      : "all";
  const activeFeatured: FeaturedFilterOption =
    searchParams.featured === "featured" || searchParams.featured === "normal"
      ? searchParams.featured
      : "all";
  const activeSort: PostSortOption = VALID_SORTS.has(
    searchParams.sort as PostSortOption
  )
    ? (searchParams.sort as PostSortOption)
    : "updated_desc";

  const parsedCategoryId =
    activeCategory !== "all" && activeCategory !== "uncategorized"
      ? parseInt(activeCategory, 10)
      : NaN;

  const queryOptions: getPostOptions = {
    page: searchParams.page,
    perPage: searchParams.perPage,
    search: searchParams.search,
    includeHiddenCategories: true,
    includeFeatured: true,
    featured: activeFeatured,
    sort: activeSort,
    ...(activeType !== "all" ? { type: activeType as PostType } : {}),
    ...(activeCategory === "uncategorized"
      ? { unCategorized: true }
      : Number.isFinite(parsedCategoryId)
        ? { categoryId: parsedCategoryId }
        : {}),
    ...(activeProtected === "public"
      ? { protected: false }
      : activeProtected === "protected"
        ? { protected: true }
        : {}),
  };

  const [posts, totalCount, categories, featuredIds] = await Promise.all([
    getPosts(queryOptions),
    getPostCount(queryOptions),
    getAllCategories({ includeHidden: true }),
    getFeaturedPostIds(),
  ]);

  const featuredSet = new Set(featuredIds);
  const hiddenCategoryIds = new Set(
    categories.filter((c) => c.hidden).map((c) => c.id)
  );
  const perPage = Number(searchParams.perPage) || POSTS_COUNT_PER_PAGE;
  const pageCount = Math.max(1, Math.ceil(totalCount / perPage));
  const currentPage = Math.max(1, Number(searchParams.page) || 1);

  const tableRows: AdminPostRow[] = posts.map((post) => {
    const linkedCategory = post.posts_category_links?.[0]?.categories || null;
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      type: post.type,
      protected: Boolean(post.protected),
      isFeatured: featuredSet.has(post.id),
      category: linkedCategory
        ? {
            id: linkedCategory.id,
            name: linkedCategory.name,
            hidden: hiddenCategoryIds.has(linkedCategory.id),
          }
        : null,
      created_at: post.created_at,
      updated_at: post.updated_at,
      cover_image: post.cover_image,
    };
  });

  const createHref =
    activeType !== "all"
      ? `/admin/posts/create?type=${encodeURIComponent(activeType)}`
      : "/admin/posts/create";

  return (
    <VStack gap={5} width="100%" maxWidth={1280}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
        <VStack gap={1} hAlign="start">
          <Heading level={1}>文章管理</Heading>
          <Text type="supporting" color="secondary">
            检索、筛选、编辑并维护站点中的所有文章、知识库、小工具与页面
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap">
          <Button label="小工具管理" variant="ghost" href="/admin/tools" />
          <Button
            label="创建小工具"
            variant="secondary"
            href="/admin/posts/create?type=tool"
          />
          <Button label="创建内容" variant="primary" href={createHref} />
        </HStack>
      </HStack>

      <Suspense>
        <PostTypeTabs activeType={activeType} />
      </Suspense>

      <Card padding={0}>
        <VStack gap={0} width="100%">
          <HStack
            padding={4}
            justify="between"
            vAlign="center"
            wrap="wrap"
            gap={3}
          >
            <Suspense>
              <PostFilters
                categories={categories.map((c) => ({
                  id: c.id,
                  name: c.name,
                  hidden: c.hidden,
                }))}
                activeCategory={activeCategory}
                activeProtected={activeProtected}
                activeFeatured={activeFeatured}
                activeSort={activeSort}
              />
            </Suspense>
            <Text type="supporting" color="secondary" hasTabularNumbers>
              共 {totalCount} 条 · 第 {currentPage}/{pageCount} 页
            </Text>
          </HStack>

          <Divider />

          <Suspense>
            <PostsTable posts={tableRows} sort={activeSort} />
          </Suspense>

          <Divider />

          <VStack padding={4} width="100%">
            <Center axis="horizontal">
              <Suspense>
                <Pagination pageCount={pageCount} />
              </Suspense>
            </Center>
          </VStack>
        </VStack>
      </Card>
    </VStack>
  );
}
