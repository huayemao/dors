"use client";

import React from "react";
import { ArrowUpRight, Calendar, Globe, Heart } from "lucide-react";
import {
  resolveSocialPlatform,
  type SocialPlatformId,
} from "@/lib/isomorphic/socialPlatforms";

export interface SocialCardProps {
  label?: string;
  author?: string;
  handle?: string;
  title?: string;
  url?: string;
  platform?: string;
  avatar?: string;
  image?: string;
  date?: string;
  stats?: string;
  desc?: string;
  children?: React.ReactNode;
}

function PlatformGlyph({ id }: { id: SocialPlatformId }) {
  switch (id) {
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden="true">
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
        </svg>
      );
    case "bilibili":
      return (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden="true">
          <path d="M17.8 4.4 19.2 3a.9.9 0 1 0-1.3-1.3l-2.1 2.1H8.2L6.1 1.7A.9.9 0 1 0 4.8 3l1.4 1.4A4 4 0 0 0 2.5 8.3v8.4a4 4 0 0 0 4 4h11a4 4 0 0 0 4-4V8.3a4 4 0 0 0-3.7-3.9ZM19.7 16.7a2.2 2.2 0 0 1-2.2 2.2h-11a2.2 2.2 0 0 1-2.2-2.2V8.3a2.2 2.2 0 0 1 2.2-2.2h11a2.2 2.2 0 0 1 2.2 2.2v8.4ZM8.4 10.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm7.2 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
        </svg>
      );
    case "bluesky":
      return (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden="true">
          <path d="M12 10.8c-1.1-2.1-4-6-6.7-7.9-2.6-1.8-3.6-1.5-4.3-1.2-.7.3-.9 1.5-.9 2.2 0 .7.4 5.7.6 6.5.8 2.8 3.7 3.7 6.3 3.4-4.2.6-7.8 2.2-3 7.5 5.3 5.5 7.3-1.2 8-4.5.7 3.3 2.7 10 8 4.5 4.8-5.3 1.2-6.9-3-7.5 2.6.3 5.5-.6 6.3-3.4.2-.8.6-5.8.6-6.5 0-.7-.2-1.9-.9-2.2-.7-.3-1.7-.6-4.3 1.2-2.7 1.9-5.6 5.8-6.7 7.9Z" />
        </svg>
      );
    case "xiaohongshu":
      return <span className="text-[10px] font-bold leading-none">红</span>;
    case "weibo":
      return <span className="text-[10px] font-bold leading-none">微</span>;
    case "zhihu":
      return <span className="text-[10px] font-bold leading-none">知</span>;
    case "wechat":
      return <span className="text-[10px] font-bold leading-none">公</span>;
    case "jike":
      return <span className="text-[10px] font-bold leading-none">即</span>;
    case "douban":
      return <span className="text-[10px] font-bold leading-none">豆</span>;
    case "douyin":
      return <span className="text-[10px] font-bold leading-none">抖</span>;
    case "instagram":
      return <span className="text-[10px] font-bold leading-none">IG</span>;
    case "threads":
      return <span className="text-[11px] font-bold leading-none">@</span>;
    case "reddit":
      return <span className="text-[10px] font-bold leading-none">r/</span>;
    case "mastodon":
      return <span className="text-[10px] font-bold leading-none">M</span>;
    case "telegram":
      return <span className="text-[10px] font-bold leading-none">TG</span>;
    case "linkedin":
      return <span className="text-[10px] font-bold leading-none">in</span>;
    default:
      return <Globe className="size-3.5" />;
  }
}

function getHostname(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function SocialCard({
  label,
  author,
  handle,
  title,
  url,
  platform,
  avatar,
  image,
  date,
  stats,
  desc,
  children,
}: SocialCardProps) {
  const safeUrl = (url || "").trim();
  const meta = resolveSocialPlatform(platform, safeUrl);
  const displayAuthor = (author || label || "").trim() || meta.name;
  const initialChar = displayAuthor.slice(0, 1).toUpperCase();
  const hostname = getHostname(safeUrl);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-background-surface)] shadow-sm transition-shadow duration-200 hover:shadow-md">
      {/* Top Brand Accent Stripe */}
      <div className={`h-1 w-full ${meta.accentBarClass}`} />

      <div className="flex flex-col gap-3.5 p-4 sm:p-5">
        {/* Header: Author + Platform Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {avatar ? (
              <img
                src={avatar}
                alt={displayAuthor}
                loading="lazy"
                className="size-10 shrink-0 rounded-full object-cover border border-[var(--color-border)]"
              />
            ) : (
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${meta.avatarBgClass}`}
              >
                {initialChar}
              </div>
            )}

            <div className="min-w-0 flex flex-col">
              <span className="truncate text-[15px] font-semibold text-[var(--color-text-primary)] leading-snug">
                {displayAuthor}
              </span>
              {handle ? (
                <span className="truncate text-xs text-[var(--color-text-secondary)]">
                  {handle}
                </span>
              ) : hostname ? (
                <span className="truncate text-xs text-[var(--color-text-secondary)]">
                  {hostname}
                </span>
              ) : null}
            </div>
          </div>

          <span
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.badgeClass}`}
          >
            <PlatformGlyph id={meta.id} />
            <span>{meta.name}</span>
          </span>
        </div>

        {/* Optional Separate Post Title */}
        {title ? (
          <div className="text-base font-semibold text-[var(--color-text-primary)] leading-snug">
            {title}
          </div>
        ) : null}

        {/* Post Quote / Excerpt Body */}
        {desc ? (
          <p className="m-0 text-sm leading-relaxed text-[var(--color-text-primary)]/90 whitespace-pre-line">
            {desc}
          </p>
        ) : null}

        {children ? (
          <div className="text-sm leading-relaxed text-[var(--color-text-primary)]/90 [&>p]:my-1.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
            {children}
          </div>
        ) : null}

        {/* Optional Preview Media Image */}
        {image ? (
          <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-background-muted)]">
            <img
              src={image}
              alt={title || displayAuthor}
              loading="lazy"
              className="max-h-80 w-full object-cover"
            />
          </div>
        ) : null}

        {/* Footer: Date, Stats & CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--color-border)]/70">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)]">
            {date ? (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="size-3.5 opacity-75" />
                {date}
              </span>
            ) : null}
            {stats ? (
              <span className="inline-flex items-center gap-1">
                <Heart className="size-3.5 opacity-75" />
                {stats}
              </span>
            ) : null}
            {!date && !stats && hostname ? <span>{hostname}</span> : null}
          </div>

          {safeUrl ? (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-primary)] no-underline transition-opacity hover:opacity-75"
            >
              <span>{meta.cta}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
