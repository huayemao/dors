"use client";

import React, { useEffect, useState } from "react";
import { FileItem } from "./types";
import { copyTextToClipboard, humanFileSize } from "@/lib/utils";
import {
  XIcon,
  ExternalLinkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
  CopyIcon,
  CheckIcon,
  DownloadIcon,
  Loader2Icon,
} from "lucide-react";
import toast from "react-hot-toast";

interface Props {
  file: FileItem | null;
  imageFiles: FileItem[];
  onClose: () => void;
  onSelectFile: (file: FileItem) => void;
}

export function ImagePreviewModal({
  file,
  imageFiles,
  onClose,
  onSelectFile,
}: Props) {
  const [zoomed, setZoomed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const currentIndex = file
    ? imageFiles.findIndex((item) => item.id === file.id)
    : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < imageFiles.length - 1;

  useEffect(() => {
    setZoomed(false);
    setLoading(true);
    setDimensions(null);
  }, [file?.id]);

  useEffect(() => {
    if (!file) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && hasPrev) {
        onSelectFile(imageFiles[currentIndex - 1]);
      } else if (e.key === "ArrowRight" && hasNext) {
        onSelectFile(imageFiles[currentIndex + 1]);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [file, hasPrev, hasNext, currentIndex, imageFiles, onClose, onSelectFile]);

  if (!file) return null;

  const originalUrl = `/api/files/${encodeURIComponent(file.name)}`;

  const handleCopyMarkdown = () => {
    const md = `![${file.displayName}](/api/files/${file.name})`;
    copyTextToClipboard(md).then(() => {
      setCopied(true);
      toast.success("已复制 Markdown 代码");
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-sm select-none animate-in fade-in duration-150"
      onClick={onClose}
    >
      {/* 顶部信息与操作栏 */}
      <div
        className="flex items-center justify-between gap-4 px-4 py-3 bg-black/50 border-b border-white/10 text-white z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex items-center gap-3">
          {imageFiles.length > 1 && currentIndex >= 0 && (
            <span className="px-2 py-0.5 rounded-md bg-white/15 text-xs font-mono flex-shrink-0">
              {currentIndex + 1} / {imageFiles.length}
            </span>
          )}
          <div className="min-w-0">
            <h4
              className="text-sm font-medium truncate text-white"
              title={file.displayName}
            >
              {file.displayName}
            </h4>
            <div className="flex items-center gap-2 text-[11px] text-white/60 font-mono">
              <span>{file.name}</span>
              {file.size && <span>· {humanFileSize(file.size)}</span>}
              {dimensions && (
                <span>
                  · {dimensions.w} × {dimensions.h} px
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white transition-colors"
            title={zoomed ? "适应窗口大小" : "1:1 查看原始像素"}
          >
            {zoomed ? (
              <>
                <ZoomOutIcon className="w-4 h-4" />
                <span className="hidden sm:inline">适应屏幕</span>
              </>
            ) : (
              <>
                <ZoomInIcon className="w-4 h-4" />
                <span className="hidden sm:inline">1:1 原寸</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white transition-colors"
            title="复制 Markdown"
          >
            {copied ? (
              <CheckIcon className="w-4 h-4 text-emerald-400" />
            ) : (
              <CopyIcon className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">复制 Markdown</span>
          </button>

          <a
            href={originalUrl}
            download={file.displayName}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white transition-colors"
            title="下载原图"
          >
            <DownloadIcon className="w-4 h-4" />
            <span className="hidden md:inline">下载</span>
          </a>

          <a
            href={originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-xs font-medium text-white transition-colors"
            title="在新标签页直接打开原图直链"
          >
            <ExternalLinkIcon className="w-4 h-4" />
            <span className="hidden sm:inline">新标签打开原图</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/25 text-white transition-colors ml-1"
            title="关闭 (Esc)"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 主图展示区 */}
      <div
        className={`relative flex-1 flex ${
          zoomed
            ? "overflow-auto items-start justify-start p-4"
            : "overflow-hidden items-center justify-center p-4 sm:p-8"
        }`}
      >
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/70 pointer-events-none">
            <Loader2Icon className="w-8 h-8 animate-spin text-primary-400" />
            <span className="text-xs">正在加载原图...</span>
          </div>
        )}

        <img
          src={originalUrl}
          alt={file.displayName}
          onClick={(e) => {
            e.stopPropagation();
            setZoomed((z) => !z);
          }}
          onLoad={(e) => {
            setLoading(false);
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
            }
          }}
          onError={() => setLoading(false)}
          className={`transition-opacity duration-200 ${
            loading ? "opacity-0" : "opacity-100"
          } ${
            zoomed
              ? "max-w-none max-h-none cursor-zoom-out m-auto"
              : "max-w-full max-h-full object-contain cursor-zoom-in rounded shadow-2xl"
          }`}
        />

        {/* 左右切换按钮 */}
        {hasPrev && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectFile(imageFiles[currentIndex - 1]);
            }}
            className="fixed left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/15 shadow-lg transition-all"
            title="上一张 (←)"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
        )}

        {hasNext && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectFile(imageFiles[currentIndex + 1]);
            }}
            className="fixed right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/15 shadow-lg transition-all"
            title="下一张 (→)"
          >
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
}
