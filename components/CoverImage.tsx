"use client";

import { SITE_META } from "@/constants";
import { isDataURL } from "@/lib/utils";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";

export interface CoverImageProps {
  src?:
    | string
    | {
        src?: { large?: string; small?: string; [key: string]: any };
        dataURLs?: {
          small?: string;
          large?: string;
          blur?: string;
          [key: string]: any;
        };
        [key: string]: any;
      }
    | null
    | any;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  blurDataURL?: string;
  fallbackSrc?: string;
  priority?: boolean;
  unoptimized?: boolean;
}

export const DEFAULT_FALLBACK_COVER = "/img/covers/cover-1.svg";

/**
 * Normalizes input cover object or string into a valid URL string
 */
export function resolveCoverUrl(
  input?:
    | string
    | {
        src?: { large?: string; small?: string; [key: string]: any };
        dataURLs?: {
          small?: string;
          large?: string;
          blur?: string;
          [key: string]: any;
        };
        [key: string]: any;
      }
    | null
    | any,
  fallback = DEFAULT_FALLBACK_COVER
): string {
  if (!input) return fallback;
  if (typeof input === "string") {
    return input.trim() || fallback;
  }
  return (
    input.src?.large ||
    input.src?.small ||
    input.dataURLs?.small ||
    fallback
  );
}

function resolveCandidateUrls(
  input: CoverImageProps["src"],
  fallback: string
): string[] {
  const candidates: string[] = [];
  const push = (val?: string | null) => {
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed && !candidates.includes(trimmed)) {
        candidates.push(trimmed);
      }
    }
  };

  if (typeof input === "string") {
    push(input);
  } else if (input && typeof input === "object") {
    push(input.src?.large);
    push(input.src?.small);
    push(input.dataURLs?.large);
    push(input.dataURLs?.small);
  }
  push(fallback);
  if (fallback !== DEFAULT_FALLBACK_COVER) {
    push(DEFAULT_FALLBACK_COVER);
  }
  return candidates;
}

/**
 * Unified, resilient cover image component.
 * Automatically falls back through candidate URLs (large -> small -> inline dataURL -> preset SVG)
 * on network/hotlink errors so cards never render broken image icons.
 */
export function CoverImage({
  src,
  alt = "Cover image",
  width,
  height,
  className,
  blurDataURL,
  fallbackSrc = DEFAULT_FALLBACK_COVER,
  priority,
  unoptimized,
}: CoverImageProps) {
  const candidates = useMemo(
    () => resolveCandidateUrls(src, fallbackSrc),
    [src, fallbackSrc]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [candidates]);

  const url =
    candidates[Math.min(candidateIndex, candidates.length - 1)] ||
    DEFAULT_FALLBACK_COVER;

  const handleError = () => {
    setCandidateIndex((prev) =>
      prev < candidates.length - 1 ? prev + 1 : prev
    );
  };

  const isNativeImg =
    isDataURL(url) ||
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.endsWith(".svg") ||
    url.includes(".svg?");

  if (isNativeImg) {
    return (
      <img
        src={url}
        alt={alt}
        width={width}
        height={height}
        className={className}
        loading={priority ? "eager" : "lazy"}
        onError={handleError}
      />
    );
  }

  const isExport = process.env.OUTPUT_MODE === "export";
  const shouldUnoptimize = unoptimized ?? (isExport || url.startsWith("/api"));
  const quality = url.includes(SITE_META.url) ? 100 : 80;

  return (
    <Image
      src={url}
      alt={alt}
      width={width || 512}
      height={height || 373}
      className={className}
      quality={quality}
      priority={priority}
      unoptimized={shouldUnoptimize}
      placeholder={blurDataURL ? "blur" : undefined}
      blurDataURL={blurDataURL || undefined}
      onError={handleError}
    />
  );
}

export default CoverImage;
