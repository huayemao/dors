import { getTools, groupToolsByCategory } from "@/lib/server/tools";
import Link from "next/link";
import type { ReactNode } from "react";

export default async function ToolsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const tools = await getTools();
  const grouped = groupToolsByCategory(tools);

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-60 shrink-0">
          <div className="lg:sticky lg:top-20 space-y-5 rounded-xl border border-muted-200 dark:border-muted-700 bg-white dark:bg-muted-900 p-4 shadow-sm">
            <Link
              href="/tools"
              className="block font-semibold text-base text-muted-800 dark:text-white hover:text-primary-500 transition-colors"
            >
              全部小工具
            </Link>
            {grouped.length === 0 ? (
              <p className="text-xs text-muted-400">暂无小工具</p>
            ) : (
              grouped.map(([category, items]) => (
                <div key={category} className="space-y-1.5">
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-400 px-2">
                    {category}
                  </div>
                  <ul className="space-y-1">
                    {items.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={`/tools/${tool.slug || tool.id}`}
                          className="block px-2 py-1.5 rounded-md text-sm text-muted-700 dark:text-muted-300 hover:bg-muted-100 dark:hover:bg-muted-800 hover:text-primary-600 dark:hover:text-primary-400 transition-colors truncate"
                        >
                          {tool.title || `Tool #${tool.id}`}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </aside>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
