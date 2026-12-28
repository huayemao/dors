import { getTools, groupToolsByCategory } from "@/lib/server/tools";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "小工具",
  description: "在线实用小工具集合，按分类浏览与使用。",
};

export default async function ToolsIndexPage() {
  const tools = await getTools();
  const grouped = groupToolsByCategory(tools);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-muted-800 dark:text-white">
          小工具
        </h1>
        <p className="mt-1 text-sm text-muted-500 dark:text-muted-400">
          常用在线小工具，按分类整理，打开即用。
        </p>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-muted-300 dark:border-muted-700 p-10 text-center text-sm text-muted-400">
          还没有发布小工具，前往后台「小工具管理」创建第一个吧。
        </div>
      ) : (
        grouped.map(([category, items]) => (
          <section key={category} className="space-y-3">
            <h2 className="text-lg font-semibold text-muted-800 dark:text-white">
              {category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.map((tool) => (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.slug || tool.id}`}
                  className="group block rounded-xl border border-muted-200 dark:border-muted-700 bg-white dark:bg-muted-900 p-5 shadow-sm hover:border-primary-500 hover:shadow transition-all"
                >
                  <div className="font-semibold text-muted-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {tool.title || `Tool #${tool.id}`}
                  </div>
                  {tool.excerpt && (
                    <p className="mt-1.5 text-sm text-muted-500 dark:text-muted-400 line-clamp-2">
                      {tool.excerpt}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
