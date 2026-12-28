import { Panel } from "@/components/Base/Panel";
import { getPosts, getPageCount } from "@/lib/server/posts";
import { BaseButtonAction } from "@glint-ui/react";
import { PostsTable } from "./PostsTable";
import { PaginateOptions } from "@/lib/paginator";
import Pagination from "@/components/Pagination";
import { Suspense } from "react";
import { PostSearch } from "@/components/PostSearch";

type SearchParams = Promise<PaginateOptions & { search?: string }>;

export default async function PostsPage(
  props: {
    searchParams: SearchParams;
  }
) {
  const searchParams = await props.searchParams;
  const posts = await getPosts({
    ...searchParams,
    includeHiddenCategories: true,
  });
  const pageCount = await getPageCount({
    ...searchParams,
    includeHiddenCategories: true,
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-muted-700 dark:text-white">文章管理</h1>
        <div className="flex items-center gap-2">
          <BaseButtonAction href={"/admin/tools"}>小工具管理</BaseButtonAction>
          <BaseButtonAction href={"/admin/posts/create?type=tool"}>创建小工具</BaseButtonAction>
          <BaseButtonAction href={"/admin/posts/create"}>创建文章</BaseButtonAction>
        </div>
      </div>
      <Panel title="文章列表" className="max-w-full">
        <PostSearch />
        <PostsTable posts={posts}></PostsTable>
        <div className="mt-4">
          <Suspense>
            <Pagination pageCount={pageCount}></Pagination>
          </Suspense>
        </div>
      </Panel>
    </div>
  );
}

