import { AppShell } from "@astryxdesign/core/AppShell";
import { Nav } from "@/components/Nav";
import { CategoriesContextProvider } from "@/contexts/categories";
import { getAllCategories } from "@/lib/server/categories";
import { getResourceItems } from "@/lib/server/resource";

import type { ReactNode } from "react";

export default async function ContentLayout({
  children,
}: {
  children: ReactNode;
  params: any;
}) {
  const resourceItems = await getResourceItems();
  const categories = await getAllCategories({ includeHidden: true });
  return (
    <CategoriesContextProvider Categories={categories}>
      <AppShell
        height="auto"
        variant="section"
        contentPadding={0}
        topNav={<Nav resourceItems={resourceItems} />}
      >
        {children}
      </AppShell>
    </CategoriesContextProvider>
  );
}
