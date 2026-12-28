import { Panel } from "@/components/Base/Panel";
import { getTools } from "@/lib/server/tools";
import { BaseButtonAction } from "@glint-ui/react";
import Link from "next/link";

export default async function AdminToolsPage() {
  const tools = await getTools();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-muted-700 dark:text-white">
          小工具管理
        </h1>
        <BaseButtonAction href={"/admin/posts/create?type=tool"}>
          创建小工具
        </BaseButtonAction>
      </div>
      <Panel title="小工具列表" className="max-w-full">
        {tools.length === 0 ? (
          <p className="text-sm text-muted-400 py-6 text-center">
            暂无小工具，点击右上角「创建小工具」开始添加。
          </p>
        ) : (
          <div className="divide-y divide-muted-200 dark:divide-muted-700">
            {tools.map((tool) => {
              const category =
                tool.posts_category_links?.[0]?.categories?.name || "未分类";
              return (
                <div
                  key={tool.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/posts/${tool.id}`}
                        className="font-medium text-sm text-muted-800 dark:text-white hover:text-primary-500 truncate"
                      >
                        {tool.title || `Tool #${tool.id}`}
                      </Link>
                      <span className="text-xs px-2 py-0.5 rounded bg-muted-100 dark:bg-muted-800 text-muted-500">
                        {category}
                      </span>
                    </div>
                    {tool.excerpt && (
                      <p className="text-xs text-muted-400 truncate mt-0.5">
                        {tool.excerpt}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <Link
                      href={`/tools/${tool.slug || tool.id}`}
                      className="text-primary-500 hover:underline"
                    >
                      查看
                    </Link>
                    <Link
                      href={`/admin/posts/${tool.id}`}
                      className="text-muted-500 hover:underline"
                    >
                      编辑
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
