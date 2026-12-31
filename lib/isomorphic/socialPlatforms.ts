export type SocialPlatformId =
  | "xiaohongshu"
  | "weibo"
  | "zhihu"
  | "bilibili"
  | "wechat"
  | "jike"
  | "douban"
  | "douyin"
  | "x"
  | "youtube"
  | "github"
  | "instagram"
  | "threads"
  | "reddit"
  | "bluesky"
  | "mastodon"
  | "telegram"
  | "linkedin"
  | "web";

export interface SocialPlatformMeta {
  id: SocialPlatformId;
  name: string;
  region: "cn" | "global" | "other";
  aliases: string[];
  hosts: string[];
  cta: string;
  accentBarClass: string;
  badgeClass: string;
  avatarBgClass: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformMeta[] = [
  // 国内平台
  {
    id: "xiaohongshu",
    name: "小红书",
    region: "cn",
    aliases: ["xhs", "red", "rednote", "小红书"],
    hosts: ["xiaohongshu.com", "xhslink.com"],
    cta: "查看笔记",
    accentBarClass: "bg-[#FF2442]",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60",
    avatarBgClass: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
  {
    id: "weibo",
    name: "微博",
    region: "cn",
    aliases: ["wb", "微博"],
    hosts: ["weibo.com", "weibo.cn"],
    cta: "查看微博",
    accentBarClass: "bg-[#E6162D]",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60",
    avatarBgClass: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
  {
    id: "zhihu",
    name: "知乎",
    region: "cn",
    aliases: ["zh", "知乎"],
    hosts: ["zhihu.com"],
    cta: "阅读知乎",
    accentBarClass: "bg-[#0066FF]",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60",
    avatarBgClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  {
    id: "bilibili",
    name: "哔哩哔哩",
    region: "cn",
    aliases: ["bili", "b站", "bilibili", "哔哩哔哩"],
    hosts: ["bilibili.com", "b23.tv"],
    cta: "前往 B 站",
    accentBarClass: "bg-[#FB7299]",
    badgeClass:
      "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-800/60",
    avatarBgClass: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  },
  {
    id: "wechat",
    name: "微信公众号",
    region: "cn",
    aliases: ["weixin", "wx", "mp", "微信", "公众号"],
    hosts: ["mp.weixin.qq.com", "weixin.qq.com"],
    cta: "阅读全文",
    accentBarClass: "bg-[#07C160]",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
    avatarBgClass:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    id: "jike",
    name: "即刻",
    region: "cn",
    aliases: ["okjike", "即刻"],
    hosts: ["okjike.com"],
    cta: "查看动态",
    accentBarClass: "bg-[#FFE411]",
    badgeClass:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
    avatarBgClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  {
    id: "douban",
    name: "豆瓣",
    region: "cn",
    aliases: ["db", "豆瓣"],
    hosts: ["douban.com"],
    cta: "查看豆瓣",
    accentBarClass: "bg-[#00B51D]",
    badgeClass:
      "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/60 dark:text-green-300 dark:border-green-800/60",
    avatarBgClass:
      "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  },
  {
    id: "douyin",
    name: "抖音",
    region: "cn",
    aliases: ["dy", "tiktok", "抖音"],
    hosts: ["douyin.com", "iesdouyin.com", "tiktok.com"],
    cta: "打开抖音",
    accentBarClass: "bg-gradient-to-r from-[#25F4EE] via-zinc-900 to-[#FE2C55]",
    badgeClass:
      "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
    avatarBgClass:
      "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100",
  },

  // 国外平台
  {
    id: "x",
    name: "X (Twitter)",
    region: "global",
    aliases: ["twitter", "tweet"],
    hosts: ["x.com", "twitter.com"],
    cta: "View on X",
    accentBarClass: "bg-zinc-900 dark:bg-zinc-200",
    badgeClass:
      "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700",
    avatarBgClass:
      "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100",
  },
  {
    id: "youtube",
    name: "YouTube",
    region: "global",
    aliases: ["yt", "youtu"],
    hosts: ["youtube.com", "youtu.be"],
    cta: "Watch on YouTube",
    accentBarClass: "bg-[#FF0000]",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60",
    avatarBgClass: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
  {
    id: "github",
    name: "GitHub",
    region: "global",
    aliases: ["gh"],
    hosts: ["github.com", "gist.github.com"],
    cta: "View on GitHub",
    accentBarClass: "bg-neutral-800 dark:bg-neutral-300",
    badgeClass:
      "bg-neutral-100 text-neutral-800 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700",
    avatarBgClass:
      "bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100",
  },
  {
    id: "instagram",
    name: "Instagram",
    region: "global",
    aliases: ["ins", "ig"],
    hosts: ["instagram.com", "instagr.am"],
    cta: "View on Instagram",
    accentBarClass: "bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
    badgeClass:
      "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-950/60 dark:text-fuchsia-300 dark:border-fuchsia-800/60",
    avatarBgClass:
      "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300",
  },
  {
    id: "threads",
    name: "Threads",
    region: "global",
    aliases: ["thread"],
    hosts: ["threads.net", "threads.com"],
    cta: "View on Threads",
    accentBarClass: "bg-zinc-900 dark:bg-zinc-200",
    badgeClass:
      "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
    avatarBgClass:
      "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
  },
  {
    id: "reddit",
    name: "Reddit",
    region: "global",
    aliases: [],
    hosts: ["reddit.com", "redd.it"],
    cta: "View on Reddit",
    accentBarClass: "bg-[#FF4500]",
    badgeClass:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/60",
    avatarBgClass:
      "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  },
  {
    id: "bluesky",
    name: "Bluesky",
    region: "global",
    aliases: ["bsky"],
    hosts: ["bsky.app", "bsky.social"],
    cta: "View on Bluesky",
    accentBarClass: "bg-[#1185FE]",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60",
    avatarBgClass: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  {
    id: "mastodon",
    name: "Mastodon",
    region: "global",
    aliases: ["fediverse", "mstdn"],
    hosts: ["mastodon.social", "mastodon.online", "mstdn.social", "fosstodon.org"],
    cta: "View on Mastodon",
    accentBarClass: "bg-[#6364FF]",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60",
    avatarBgClass:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  },
  {
    id: "telegram",
    name: "Telegram",
    region: "global",
    aliases: ["tg"],
    hosts: ["t.me", "telegram.me", "telegram.org"],
    cta: "Open in Telegram",
    accentBarClass: "bg-[#26A5E4]",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60",
    avatarBgClass: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    region: "global",
    aliases: ["li"],
    hosts: ["linkedin.com"],
    cta: "View on LinkedIn",
    accentBarClass: "bg-[#0A66C2]",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60",
    avatarBgClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  {
    id: "web",
    name: "网页卡片",
    region: "other",
    aliases: ["link", "site", "other"],
    hosts: [],
    cta: "访问原链接",
    accentBarClass: "bg-stone-500",
    badgeClass:
      "bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
    avatarBgClass:
      "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  },
];

export function resolveSocialPlatform(
  explicitPlatform?: string,
  url?: string
): SocialPlatformMeta {
  const normalized = (explicitPlatform || "").trim().toLowerCase();
  if (normalized) {
    const byExplicit = SOCIAL_PLATFORMS.find(
      (p) => p.id === normalized || p.aliases.includes(normalized)
    );
    if (byExplicit) return byExplicit;
  }

  if (url) {
    try {
      const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
      const byHost = SOCIAL_PLATFORMS.find((p) =>
        p.hosts.some((h) => hostname === h || hostname.endsWith(`.${h}`))
      );
      if (byHost) return byHost;
    } catch {
      // Ignore malformed URLs
    }
  }

  return SOCIAL_PLATFORMS[SOCIAL_PLATFORMS.length - 1];
}
