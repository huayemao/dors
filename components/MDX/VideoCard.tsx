"use client";

import React, { useMemo, useState } from "react";
import { Clock, ExternalLink, Film, Play } from "lucide-react";

export interface VideoCardProps {
  title?: string;
  src?: string;
  url?: string;
  bvid?: string;
  poster?: string;
  duration?: string;
  platform?: string;
  aspect?: string;
  desc?: string;
  children?: React.ReactNode;
}

interface ParsedVideoSource {
  kind: "direct" | "bilibili" | "youtube" | "vimeo" | "external";
  platformLabel: string;
  embedUrl?: string;
  externalUrl: string;
  autoPoster?: string;
}

function parseVideoSource(
  rawUrl: string,
  explicitBvid?: string,
  explicitPlatform?: string,
  preferDirect?: boolean
): ParsedVideoSource {
  const url = (rawUrl || "").trim();

  // Explicit Bilibili BV id
  if (explicitBvid) {
    const cleanBv = explicitBvid.trim();
    return {
      kind: "bilibili",
      platformLabel: "Bilibili",
      embedUrl: `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(cleanBv)}&high_quality=1&autoplay=1`,
      externalUrl: url || `https://www.bilibili.com/video/${cleanBv}`,
    };
  }

  // Bilibili URL
  const biliBvMatch = url.match(/bilibili\.com\/video\/(BV[0-9A-Za-z]+)/i);
  if (biliBvMatch) {
    const bvid = biliBvMatch[1];
    return {
      kind: "bilibili",
      platformLabel: "Bilibili",
      embedUrl: `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&high_quality=1&autoplay=1`,
      externalUrl: url,
    };
  }

  // YouTube URL (watch, youtu.be, shorts, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch) {
    const vid = ytMatch[1];
    return {
      kind: "youtube",
      platformLabel: "YouTube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`,
      externalUrl: url,
      autoPoster: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
    };
  }

  // Vimeo URL
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    const vid = vimeoMatch[1];
    return {
      kind: "vimeo",
      platformLabel: "Vimeo",
      embedUrl: `https://player.vimeo.com/video/${vid}?autoplay=1`,
      externalUrl: url,
    };
  }

  // Direct media files or internal /api/files/ video (both relative and absolute URLs)
  const cleanPath = url.split(/[?#]/)[0].toLowerCase();
  const isKnownNonEmbeddablePlatform =
    /douyin\.com|xiaohongshu\.com|xhslink\.com|v\.qq\.com|ixigua\.com|b23\.tv|bilibili\.com/i.test(
      url
    );

  if (
    /\.(mp4|webm|mov|m4v|ogg|ogv|mkv)$/.test(cleanPath) ||
    cleanPath.includes("/api/files/") ||
    (preferDirect && Boolean(url) && !isKnownNonEmbeddablePlatform)
  ) {
    return {
      kind: "direct",
      platformLabel: explicitPlatform || "视频",
      externalUrl: url,
    };
  }

  // External non-embeddable platforms (抖音, 小红书, 腾讯视频, etc.)
  let label = explicitPlatform || "视频链接";
  if (!explicitPlatform && url) {
    try {
      const host = new URL(url).hostname.toLowerCase();
      if (host.includes("douyin.com")) label = "抖音";
      else if (host.includes("xiaohongshu.com") || host.includes("xhslink.com"))
        label = "小红书";
      else if (host.includes("v.qq.com")) label = "腾讯视频";
      else if (host.includes("ixigua.com")) label = "西瓜视频";
      else if (host.includes("bilibili.com") || host.includes("b23.tv"))
        label = "Bilibili";
      else label = host.replace(/^www\./, "");
    } catch {
      // keep default
    }
  }

  return {
    kind: "external",
    platformLabel: label,
    externalUrl: url,
  };
}

export function VideoCard({
  title,
  src,
  url,
  bvid,
  poster,
  duration,
  platform,
  aspect,
  desc,
  children,
}: VideoCardProps) {
  const [playing, setPlaying] = useState(false);
  const [playError, setPlayError] = useState(false);

  const rawSource = src || url || "";
  const preferDirect = Boolean(src);
  const parsed = useMemo(
    () => parseVideoSource(rawSource, bvid, platform, preferDirect),
    [rawSource, bvid, platform, preferDirect]
  );

  const effectivePoster = poster || parsed.autoPoster || "";
  const canInlinePlay = parsed.kind !== "external" && Boolean(rawSource || bvid);

  const isVertical = aspect === "9/16" || aspect === "3/4";
  const cardWidthClass = isVertical ? "w-full max-w-sm mx-auto" : "w-full";
  const aspectClass =
    aspect === "4/3"
      ? "aspect-[4/3]"
      : aspect === "9/16"
        ? "aspect-[9/16]"
        : aspect === "3/4"
          ? "aspect-[3/4]"
          : "aspect-video";

  return (
    <div
      className={`not-prose my-6 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-background-surface)] shadow-sm transition-shadow duration-200 hover:shadow-md ${cardWidthClass}`}
    >
      {/* Stage */}
      <div className={`relative w-full overflow-hidden bg-zinc-950 ${aspectClass}`}>
        {playing && parsed.kind === "direct" ? (
          playError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center text-white/80">
              <Film className="size-10 text-white/40" />
              <p className="m-0 text-sm">当前浏览器无法直接解码该视频，请在新窗口打开播放</p>
              <a
                href={parsed.externalUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white no-underline hover:bg-white/25"
              >
                <span>打开视频链接</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          ) : (
            <video
              key={parsed.externalUrl}
              src={parsed.externalUrl}
              poster={effectivePoster || undefined}
              controls
              autoPlay
              playsInline
              preload="auto"
              onError={() => setPlayError(true)}
              className="h-full w-full object-contain bg-black"
            />
          )
        ) : playing && parsed.embedUrl ? (
          <iframe
            src={parsed.embedUrl}
            title={title || "视频播放"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <div className="group relative h-full w-full">
            {effectivePoster ? (
              <img
                src={effectivePoster}
                alt={title || "视频封面"}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : parsed.kind === "direct" && parsed.externalUrl ? (
              <video
                src={`${parsed.externalUrl}#t=0.1`}
                preload="metadata"
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-stone-800 to-zinc-900">
                <Film className="size-12 text-white/20" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/25 transition-colors group-hover:via-black/10" />

            {/* Top-left Platform Pill */}
            <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md border border-white/15">
              <Film className="size-3" />
              <span>{parsed.platformLabel}</span>
            </div>

            {/* Bottom-right Duration Pill */}
            {duration ? (
              <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-sm">
                <Clock className="size-3" />
                <span>{duration}</span>
              </div>
            ) : null}

            {/* Center Play Button */}
            {canInlinePlay ? (
              <button
                type="button"
                onClick={() => {
                  setPlayError(false);
                  setPlaying(true);
                }}
                aria-label={`播放视频：${title || "视频"}`}
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
              >
                <span className="flex size-16 items-center justify-center rounded-full bg-white/95 text-zinc-950 shadow-xl transition-transform duration-200 group-hover:scale-110">
                  <Play className="size-7 fill-current translate-x-0.5" />
                </span>
              </button>
            ) : parsed.externalUrl ? (
              <a
                href={parsed.externalUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={`前往原站观看：${title || "视频"}`}
                className="absolute inset-0 flex items-center justify-center no-underline"
              >
                <span className="flex size-16 items-center justify-center rounded-full bg-white/95 text-zinc-950 shadow-xl transition-transform duration-200 group-hover:scale-110">
                  <Play className="size-7 fill-current translate-x-0.5" />
                </span>
              </a>
            ) : null}
          </div>
        )}
      </div>

      {/* Footer Info Bar */}
      {(title || desc || children || parsed.externalUrl) && (
        <div className="flex items-start justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0 flex-1 flex flex-col gap-1">
            {title ? (
              <div className="text-[15px] font-semibold text-[var(--color-text-primary)] leading-snug">
                {title}
              </div>
            ) : null}
            {desc ? (
              <p className="m-0 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {desc}
              </p>
            ) : null}
            {children ? (
              <div className="text-xs leading-relaxed text-[var(--color-text-secondary)] [&>p]:m-0">
                {children}
              </div>
            ) : null}
          </div>

          {parsed.externalUrl && parsed.kind !== "direct" ? (
            <a
              href={parsed.externalUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-secondary)] no-underline transition-colors hover:bg-[var(--color-background-muted)] hover:text-[var(--color-text-primary)]"
            >
              <span>原站观看</span>
              <ExternalLink className="size-3" />
            </a>
          ) : null}
        </div>
      )}
    </div>
  );
}
