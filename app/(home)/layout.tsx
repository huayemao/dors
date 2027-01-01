import { AppShell } from "@astryxdesign/core/AppShell";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { getAllCategories } from "@/lib/server/categories";
import { getTags } from "@/lib/server/tags";
import { CategoriesContextProvider } from "@/contexts/categories";
import { TagsContextProvider } from "@/contexts/tags";
import { getResourceItems } from "@/lib/server/resource";
import { isServerAuthenticated } from "@/lib/server/auth/credentials";

import type { ReactNode } from "react";

export default async function MainLayout({
  children,
}: {
  children: ReactNode;
  params: any;
}) {
  const [categories, tags, resourceItems, isAdmin] = await Promise.all([
    getAllCategories({ includeHidden: true }),
    getTags(),
    getResourceItems(),
    isServerAuthenticated(),
  ]);

  return (
    <CategoriesContextProvider Categories={categories}>
      <TagsContextProvider tags={tags}>
        <AppShell
          height="auto"
          variant="section"
          contentPadding={0}
          topNav={<Nav resourceItems={resourceItems} isAuthenticated={isAdmin} />}
        >
          {children}
          <Footer />
        </AppShell>
      </TagsContextProvider>
    </CategoriesContextProvider>
  );
}
