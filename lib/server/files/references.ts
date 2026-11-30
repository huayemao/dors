import prisma from "@/lib/prisma";

let cachedReferencedFileNames: Set<string> | null = null;
let lastCacheTime = 0;
let inflightPromise: Promise<Set<string>> | null = null;
const CACHE_TTL = 10 * 60 * 1000; // 10 分钟缓存

export function getCachedReferencedFileNames(): Set<string> | null {
  if (cachedReferencedFileNames && Date.now() - lastCacheTime < CACHE_TTL) {
    return cachedReferencedFileNames;
  }
  return null;
}

export async function getReferencedFileNames(forceRefresh = false): Promise<Set<string>> {
  if (!forceRefresh) {
    const cached = getCachedReferencedFileNames();
    if (cached) return cached;
    if (inflightPromise) return inflightPromise;
  }

  inflightPromise = (async () => {
    try {
      const posts = await prisma.posts.findMany({
        where: {
          OR: [
            { content: { contains: "/api/files/" } },
            { content: { contains: "/files/" } },
          ],
        },
        select: {
          content: true,
          cover_image: true,
        },
      });

      const coverPosts = await prisma.posts.findMany({
        where: {
          NOT: {
            cover_image: { equals: null as any },
          },
        },
        select: {
          cover_image: true,
        },
      }).catch(() => []);

      const refNames = new Set<string>();
      const rx = /(?:https?:\/\/[^\s\)\"\'>]+)?\/api\/files\/([^\s\)\"\'>\?#]+)/g;

      for (const p of posts) {
        if (p.content) {
          rx.lastIndex = 0;
          let m;
          while ((m = rx.exec(p.content)) !== null) {
            try {
              refNames.add(decodeURIComponent(m[1]));
            } catch {}
            refNames.add(m[1]);
          }
        }
        if (p.cover_image) {
          try {
            const coverStr = JSON.stringify(p.cover_image);
            rx.lastIndex = 0;
            let m;
            while ((m = rx.exec(coverStr)) !== null) {
              try {
                refNames.add(decodeURIComponent(m[1]));
              } catch {}
              refNames.add(m[1]);
            }
          } catch {}
        }
      }

      for (const p of coverPosts) {
        if (p.cover_image) {
          try {
            const coverStr = JSON.stringify(p.cover_image);
            rx.lastIndex = 0;
            let m;
            while ((m = rx.exec(coverStr)) !== null) {
              try {
                refNames.add(decodeURIComponent(m[1]));
              } catch {}
              refNames.add(m[1]);
            }
          } catch {}
        }
      }

      cachedReferencedFileNames = refNames;
      lastCacheTime = Date.now();
      return refNames;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export function invalidateReferencedFilesCache() {
  cachedReferencedFileNames = null;
  lastCacheTime = 0;
}
