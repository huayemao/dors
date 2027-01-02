import prisma from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import { postVisibilityWhere } from "@/lib/server/posts/visibility";
import { getActivityCardsFromSettingValue } from "@/lib/isomorphic/getActivityCards";
import { getNavResourceItems } from "@/lib/isomorphic/getNavResourceItems";
import { getDateString } from "@/lib/utils";
import {
  type ActivityCardConfig,
  type EvergreenBlockType,
  resolveBlockType,
  normalizeColSpan,
  normalizeRowSpan,
} from "@/lib/isomorphic/evergreen";

export type ActivityCardDisplayMode = "carousel" | "list";
export type { ActivityCardConfig, EvergreenBlockType };

export interface ActivityCardPostItem {
  id: number | string;
  title: string;
  excerpt: string;
  href: string;
  cover_image?: any;
  dateLabel: string;
  isExternal?: boolean;
}

export interface ActivityCardData extends ActivityCardConfig {
  href: string;
  posts?: ActivityCardPostItem[];
}

export const getActivityCards = unstable_cache(async (): Promise<ActivityCardData[]> => {
  const setting = await prisma.settings.findUnique({
    where: {
      key: "activity_cards",
    },
  });

  if (!setting?.value) {
    return [];
  }

  const rawCards = getActivityCardsFromSettingValue(setting.value as string) as ActivityCardData[];

  const allPostIds = Array.from(
    new Set(
      rawCards.flatMap((card) =>
        Array.isArray(card.postIds)
          ? card.postIds.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0)
          : []
      )
    )
  );

  let postMap = new Map<number, ActivityCardPostItem>();
  if (allPostIds.length > 0) {
    const foundPosts = await prisma.posts.findMany({
      where: {
        id: { in: allPostIds },
        ...postVisibilityWhere("public"),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        cover_image: true,
        updated_at: true,
        created_at: true,
      },
    });

    for (const p of foundPosts) {
      postMap.set(p.id, {
        id: p.id,
        title: p.title || "未命名文章",
        excerpt: p.excerpt || "",
        href: p.slug ? `/${p.slug}` : `/posts/${p.id}`,
        cover_image: p.cover_image,
        dateLabel: p.updated_at ? getDateString(p.updated_at) : "",
      });
    }
  }

  return rawCards.map((card) => {
    const ids = Array.isArray(card.postIds)
      ? card.postIds.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0)
      : [];
    const postItems = ids
      .map((id) => postMap.get(id))
      .filter((item): item is ActivityCardPostItem => Boolean(item));
    const blockType = resolveBlockType(card);
    const rawLinks = Array.isArray(card.links) ? card.links : [];

    // For carousel and post-list containers, merge custom links right alongside posts
    const customLinkItems: ActivityCardPostItem[] =
      blockType === "carousel" || blockType === "post-list"
        ? rawLinks
            .filter(
              (l) =>
                l &&
                typeof l.label === "string" &&
                l.label.trim().length > 0 &&
                typeof l.href === "string" &&
                l.href.trim().length > 0
            )
            .map((l, idx) => {
              const href = l.href.trim();
              const isExternal = /^https?:\/\//i.test(href);
              return {
                id: l.id || `link-${idx}-${href}`,
                title: l.label.trim(),
                excerpt: (l.description || "").trim(),
                href,
                cover_image: l.imgUrl?.trim() || undefined,
                dateLabel: (l.badge || "").trim(),
                isExternal,
              };
            })
        : [];

    return {
      ...card,
      href: card.href || "#",
      postIds: ids,
      blockType,
      displayMode: blockType === "post-list" ? "list" : card.displayMode === "list" ? "list" : "carousel",
      colSpan: normalizeColSpan(card.colSpan),
      rowSpan: normalizeRowSpan(card.rowSpan),
      links: rawLinks,
      posts: [...postItems, ...customLinkItems],
    };
  });
}, ['activity_cards'], {
  tags: ['settings_activity_cards', 'activity_cards', 'posts']
});

export const getNavContent = unstable_cache(
  async function () {
    const res = (
      await prisma.settings.findFirst({ where: { key: "nav_content_post_id" } })
    )?.value;

    if (!res) {
      return null;
    }

    const postId = Number(res as string[][0]);

    const post = await prisma.posts.findFirst({
      where: {
        id: postId,
      },
    });

    return { postId, post };
  },
  ["settings", "nav_content_post_id"],
  { tags: ["settings_nav_content_post_id", "posts"] }
);

export async function parsedNavigationPage(items: any[]) {
  const allContent = items
    .map(
      (e, i) =>
        `\n<Container tags="${e.tags}" id="${e.id}" i="${i}">\n${e.content}\n</Container>\n`
    )
    .join("\n");

  return allContent;
}

export const getResourceItems = unstable_cache(async function () {
  const resourceItemsRes = (
    await prisma.settings.findFirst({ where: { key: "nav_resource" } })
  )?.value;
  const resourceItems = getNavResourceItems(resourceItemsRes as string[]);
  return resourceItems;
}, ['settings', 'nav_resource'], { tags: ['settings_nav_resource'] });

export {
  type FooterLinkItem,
  type FooterColumn,
  type FooterConfig,
  DEFAULT_FOOTER_CONFIG,
  parseFooterConfig,
} from "@/lib/isomorphic/footer";
import {
  FooterConfig,
  DEFAULT_FOOTER_CONFIG,
  parseFooterConfig,
} from "@/lib/isomorphic/footer";

export const getFooterConfig = unstable_cache(
  async function (): Promise<FooterConfig> {
    try {
      const setting = await prisma.settings.findFirst({
        where: { key: "footer_config" },
      });
      if (!setting?.value) {
        return DEFAULT_FOOTER_CONFIG;
      }
      return parseFooterConfig(setting.value);
    } catch (e) {
      console.error("Failed to get footer config:", e);
      return DEFAULT_FOOTER_CONFIG;
    }
  },
  ["settings", "footer_config"],
  { tags: ["settings_footer_config"] }
);

