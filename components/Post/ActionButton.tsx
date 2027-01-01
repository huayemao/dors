"use client";

import { useState } from "react";
import { ListTree } from "lucide-react";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { VStack } from "@astryxdesign/core/VStack";
import { Divider } from "@astryxdesign/core/Divider";
import type { Toc } from "@stefanprobst/rehype-extract-toc";

import { SimpleAside } from "./SideTabs";
import RelatedContent from "./RelatedContent";
import { getPostLang, getPostStrings } from "@/lib/isomorphic/postLocale";

interface Props {
  post: any;
  posts?: any[];
  toc?: Toc | null;
  canEdit?: boolean;
}

export function ActionButton({ post, posts, toc, canEdit = false }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const lang = getPostLang(post?.meta);
  const strings = getPostStrings(lang);

  return (
    <VStack className="lg:hidden print:hidden">
      <IconButton
        size="sm"
        variant="secondary"
        label={strings.actionsTitle}
        tooltip={strings.actionsTitle}
        icon={<ListTree className="size-4" />}
        onClick={() => setIsOpen(true)}
      />

      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        label={strings.actionsTitle}
        side="end"
        width={360}
        padding={4}
      >
        <VStack gap={4} width="100%">
          <DrawerHeader
            title={strings.actionsTitle}
            hasDivider
            onOpenChange={setIsOpen}
          />
          <SimpleAside
            post={post}
            posts={posts}
            toc={toc}
            canEdit={canEdit}
            onNavigate={() => setIsOpen(false)}
          />
          {posts && posts.length > 0 && (
            <>
              <Divider />
              <RelatedContent
                posts={posts}
                title={strings.relatedContent}
                variant="compact"
                onNavigate={() => setIsOpen(false)}
              />
            </>
          )}
        </VStack>
      </Drawer>
    </VStack>
  );
}
