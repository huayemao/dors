"use client";

import React, { useMemo, useRef, useState } from "react";
import { Copy, Film, Paperclip, Share2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Badge } from "@astryxdesign/core/Badge";
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@astryxdesign/core/ToggleButton";

import { AttachmentCard } from "@/components/MDX/AttachmentCard";
import { VideoCard } from "@/components/MDX/VideoCard";
import { SocialCard } from "@/components/MDX/SocialCard";
import {
  SOCIAL_PLATFORMS,
  resolveSocialPlatform,
} from "@/lib/isomorphic/socialPlatforms";
import { copyTextToClipboard } from "@/lib/utils";

export type InsertComponentTab = "attachment" | "video" | "social";

interface InsertComponentModalProps {
  isOpen: boolean;
  initialTab: InsertComponentTab;
  onClose: () => void;
  onInsert: (markdown: string) => void;
}

function escapeAttr(val: string): string {
  return val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ").trim();
}

function escapeBracketLabel(val: string): string {
  return val.replace(/[\[\]]/g, "").replace(/\r?\n/g, " ").trim();
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function buildAttrsString(entries: Array<[string, string | undefined]>): string {
  const parts: string[] = [];
  for (const [k, raw] of entries) {
    const cleaned = (raw || "").trim();
    if (!cleaned) continue;
    parts.push(`${k}="${escapeAttr(cleaned)}"`);
  }
  return parts.length > 0 ? `{${parts.join(" ")}}` : "";
}

export function InsertComponentModal({
  isOpen,
  initialTab,
  onClose,
  onInsert,
}: InsertComponentModalProps) {
  const [tab, setTab] = useState<InsertComponentTab>(initialTab);

  // Sync tab whenever opened with a new initialTab
  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Attachment form state
  const [attName, setAttName] = useState("");
  const [attUrl, setAttUrl] = useState("");
  const [attSize, setAttSize] = useState("");
  const [attType, setAttType] = useState("");
  const [attDesc, setAttDesc] = useState("");
  const [uploadingFile, setUploadingFile] = useState(false);
  const attFileInputRef = useRef<HTMLInputElement>(null);

  // Video form state
  const [vidTitle, setVidTitle] = useState("");
  const [vidSrc, setVidSrc] = useState("");
  const [vidPoster, setVidPoster] = useState("");
  const [vidDuration, setVidDuration] = useState("");
  const [vidAspect, setVidAspect] = useState("16/9");
  const [vidDesc, setVidDesc] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const vidFileInputRef = useRef<HTMLInputElement>(null);

  // Social form state
  const [socUrl, setSocUrl] = useState("");
  const [socPlatform, setSocPlatform] = useState("auto");
  const [socAuthor, setSocAuthor] = useState("");
  const [socHandle, setSocHandle] = useState("");
  const [socTitle, setSocTitle] = useState("");
  const [socBody, setSocBody] = useState("");
  const [socDate, setSocDate] = useState("");
  const [socStats, setSocStats] = useState("");
  const [socAvatar, setSocAvatar] = useState("");
  const [socImage, setSocImage] = useState("");

  const detectedSocialPlatform = useMemo(
    () =>
      resolveSocialPlatform(
        socPlatform === "auto" ? undefined : socPlatform,
        socUrl
      ),
    [socPlatform, socUrl]
  );

  const socialPlatformOptions = useMemo(() => {
    const cn = SOCIAL_PLATFORMS.filter((p) => p.region === "cn");
    const global = SOCIAL_PLATFORMS.filter((p) => p.region === "global");
    return [
      { value: "auto", label: "自动根据链接识别" },
      {
        type: "section" as const,
        title: "国内平台",
        options: cn.map((p) => ({ value: p.id, label: p.name })),
      },
      {
        type: "section" as const,
        title: "国外平台",
        options: global.map((p) => ({ value: p.id, label: p.name })),
      },
      { value: "web", label: "通用网页卡片" },
    ];
  }, []);

  const handleUploadFile = async (
    file: File,
    target: "attachment" | "video"
  ) => {
    const setBusy =
      target === "attachment" ? setUploadingFile : setUploadingVideo;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("files", file);
      formData.append("uploadOriginal", "true");
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const uploaded = data?.files?.[0];
      if (!uploaded) {
        throw new Error("未返回文件信息");
      }

      if (target === "attachment") {
        setAttName(uploaded.displayName || file.name);
        setAttUrl(uploaded.url);
        setAttSize(formatBytes(uploaded.size || file.size));
        const ext = (uploaded.displayName || file.name).split(".").pop() || "";
        if (ext && ext !== (uploaded.displayName || file.name)) {
          setAttType(ext.toLowerCase());
        }
      } else {
        setVidSrc(uploaded.url);
        if (!vidTitle) {
          setVidTitle((uploaded.displayName || file.name).replace(/\.[^.]+$/, ""));
        }
      }
      toast.success("文件上传成功，已自动填充信息");
    } catch (err: any) {
      toast.error(err?.message || "上传失败，请稍后重试");
    } finally {
      setBusy(false);
    }
  };

  const generatedMarkdown = useMemo(() => {
    if (tab === "attachment") {
      const label = escapeBracketLabel(attName || "附件文件");
      const trimmedDesc = attDesc.trim();
      const hasMultiLineDesc = trimmedDesc.includes("\n");
      const attrs = buildAttrsString([
        ["url", attUrl],
        ["size", attSize],
        ["type", attType],
        ["desc", hasMultiLineDesc ? undefined : trimmedDesc],
      ]);
      if (hasMultiLineDesc) {
        return `:::attachment[${label}]${attrs}\n${trimmedDesc}\n:::`;
      }
      return `::attachment[${label}]${attrs}`;
    }

    if (tab === "video") {
      const label = escapeBracketLabel(vidTitle || "视频演示");
      const trimmedDesc = vidDesc.trim();
      const hasMultiLineDesc = trimmedDesc.includes("\n");
      const attrs = buildAttrsString([
        ["src", vidSrc],
        ["poster", vidPoster],
        ["duration", vidDuration],
        ["aspect", vidAspect !== "16/9" ? vidAspect : undefined],
        ["desc", hasMultiLineDesc ? undefined : trimmedDesc],
      ]);
      if (hasMultiLineDesc) {
        return `:::video[${label}]${attrs}\n${trimmedDesc}\n:::`;
      }
      return `::video[${label}]${attrs}`;
    }

    // Social card
    const label = escapeBracketLabel(socAuthor || detectedSocialPlatform.name);
    const trimmedBody = socBody.trim();
    const attrs = buildAttrsString([
      ["url", socUrl],
      ["platform", socPlatform !== "auto" ? socPlatform : undefined],
      ["handle", socHandle],
      ["title", socTitle],
      ["date", socDate],
      ["stats", socStats],
      ["avatar", socAvatar],
      ["image", socImage],
    ]);

    if (trimmedBody) {
      return `:::social[${label}]${attrs}\n${trimmedBody}\n:::`;
    }
    return `::social[${label}]${attrs}`;
  }, [
    tab,
    attName,
    attUrl,
    attSize,
    attType,
    attDesc,
    vidTitle,
    vidSrc,
    vidPoster,
    vidDuration,
    vidAspect,
    vidDesc,
    socAuthor,
    socUrl,
    socPlatform,
    socHandle,
    socTitle,
    socBody,
    socDate,
    socStats,
    socAvatar,
    socImage,
    detectedSocialPlatform.name,
  ]);

  const handleConfirmInsert = () => {
    if (tab === "attachment" && !attUrl.trim()) {
      toast.error("请先上传附件或填写文件链接");
      return;
    }
    if (tab === "video" && !vidSrc.trim()) {
      toast.error("请填写视频链接或上传视频文件");
      return;
    }
    if (tab === "social" && !socUrl.trim() && !socBody.trim()) {
      toast.error("请至少填写社媒链接或引用内容");
      return;
    }

    onInsert(generatedMarkdown);
    toast.success("已插入 Markdown 组件语法到正文");
    onClose();
  };

  const handleCopyMarkdown = () => {
    copyTextToClipboard(generatedMarkdown);
    toast.success("已复制 Markdown 语法到剪贴板");
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      purpose="form"
      width={780}
      maxHeight="88dvh"
      padding={5}
    >
      <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
        <DialogHeader
          title="插入文章特殊组件"
          subtitle="使用 Markdown 兼容的 directive 语法（::attachment / ::video / :::social），清晰易读且支持实时预览"
          hasDivider
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        />

        <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
          <ToggleButtonGroup
            type="single"
            label="组件类型"
            size="sm"
            value={tab}
            onChange={(val) => {
              if (val === "attachment" || val === "video" || val === "social") {
                setTab(val);
              }
            }}
          >
            <ToggleButton
              value="attachment"
              label="附件卡片"
              icon={<Paperclip className="size-3.5" />}
            />
            <ToggleButton
              value="video"
              label="视频卡片"
              icon={<Film className="size-3.5" />}
            />
            <ToggleButton
              value="social"
              label="社媒卡片"
              icon={<Share2 className="size-3.5" />}
            />
          </ToggleButtonGroup>

          {tab === "social" && (
            <Badge
              variant="info"
              label={`当前识别：${detectedSocialPlatform.name}`}
            />
          )}
        </HStack>

        <VStack isScrollable gap={4} width="100%" className="min-h-0 flex-1 pr-1">
          {/* Attachment Form */}
          {tab === "attachment" && (
            <VStack gap={3} width="100%">
              <HStack gap={2} vAlign="center" wrap="wrap" width="100%">
                <input
                  ref={attFileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleUploadFile(file, "attachment");
                      e.target.value = "";
                    }
                  }}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  label={uploadingFile ? "上传中…" : "上传本地文件作为附件"}
                  icon={<Upload className="size-3.5" />}
                  isLoading={uploadingFile}
                  isDisabled={uploadingFile}
                  onClick={() => attFileInputRef.current?.click()}
                />
                <Text type="supporting" color="secondary">
                  上传后自动填充文件名、链接、大小与格式，或直接手动填写外链
                </Text>
              </HStack>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <TextInput
                  label="附件名称"
                  isRequired
                  placeholder="例如：2026 年度设计规范.pdf"
                  value={attName}
                  onChange={setAttName}
                  width="100%"
                />
                <TextInput
                  label="文件链接 URL"
                  isRequired
                  placeholder="/api/files/... 或 https://..."
                  value={attUrl}
                  onChange={setAttUrl}
                  width="100%"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <TextInput
                  label="文件大小（可选）"
                  placeholder="例如：2.4 MB"
                  value={attSize}
                  onChange={setAttSize}
                  width="100%"
                />
                <TextInput
                  label="文件类型后缀（可选，默认自动识别）"
                  placeholder="如 pdf / zip / xlsx / mp3"
                  value={attType}
                  onChange={setAttType}
                  width="100%"
                />
              </div>

              <TextArea
                label="附件说明（可选）"
                rows={2}
                placeholder="补充文件用途、版本或解压密码等说明"
                value={attDesc}
                onChange={setAttDesc}
                width="100%"
              />
            </VStack>
          )}

          {/* Video Form */}
          {tab === "video" && (
            <VStack gap={3} width="100%">
              <HStack gap={2} vAlign="center" wrap="wrap" width="100%">
                <input
                  ref={vidFileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleUploadFile(file, "video");
                      e.target.value = "";
                    }
                  }}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  label={uploadingVideo ? "上传中…" : "上传本地视频"}
                  icon={<Upload className="size-3.5" />}
                  isLoading={uploadingVideo}
                  isDisabled={uploadingVideo}
                  onClick={() => vidFileInputRef.current?.click()}
                />
                <Text type="supporting" color="secondary">
                  支持直链 MP4/WebM、Bilibili、YouTube、Vimeo、抖音、小红书等
                </Text>
              </HStack>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <TextInput
                  label="视频标题"
                  placeholder="例如：设计系统交互演示"
                  value={vidTitle}
                  onChange={setVidTitle}
                  width="100%"
                />
                <TextInput
                  label="视频地址（URL）"
                  isRequired
                  placeholder="https://www.bilibili.com/video/BV... 或 .mp4"
                  value={vidSrc}
                  onChange={setVidSrc}
                  width="100%"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                <TextInput
                  label="封面图 URL（可选）"
                  placeholder="YouTube 可自动获取"
                  value={vidPoster}
                  onChange={setVidPoster}
                  width="100%"
                />
                <TextInput
                  label="视频时长（可选）"
                  placeholder="例如：04:32"
                  value={vidDuration}
                  onChange={setVidDuration}
                  width="100%"
                />
                <Selector
                  label="画幅比例"
                  width="100%"
                  value={vidAspect}
                  onChange={(val) => setVidAspect(val || "16/9")}
                  options={[
                    { value: "16/9", label: "16:9 横屏（默认）" },
                    { value: "4/3", label: "4:3 传统" },
                    { value: "9/16", label: "9:16 竖屏短视频" },
                  ]}
                />
              </div>

              <TextArea
                label="视频简介（可选）"
                rows={2}
                placeholder="补充视频要点或时间戳说明"
                value={vidDesc}
                onChange={setVidDesc}
                width="100%"
              />
            </VStack>
          )}

          {/* Social Form */}
          {tab === "social" && (
            <VStack gap={3} width="100%">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                <div className="sm:col-span-2">
                  <TextInput
                    label="社媒原文链接 URL"
                    placeholder="粘贴小红书 / 微博 / 知乎 / B站 / 微信 / X / YouTube / GitHub 等链接"
                    value={socUrl}
                    onChange={setSocUrl}
                    width="100%"
                  />
                </div>
                <Selector
                  label="平台"
                  width="100%"
                  hasSearch
                  searchPlaceholder="搜索平台…"
                  value={socPlatform}
                  onChange={(val) => setSocPlatform(val || "auto")}
                  options={socialPlatformOptions}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <TextInput
                  label="作者 / 账号名"
                  placeholder="例如：花野猫"
                  value={socAuthor}
                  onChange={setSocAuthor}
                  width="100%"
                />
                <TextInput
                  label="账号标识 Handle（可选）"
                  placeholder="例如：@huayemao 或 公众号名"
                  value={socHandle}
                  onChange={setSocHandle}
                  width="100%"
                />
              </div>

              <TextInput
                label="帖子标题（可选，知乎/公众号/小红书笔记常用）"
                placeholder="可选标题"
                value={socTitle}
                onChange={setSocTitle}
                width="100%"
              />

              <TextArea
                label="正文 / 引用摘要（支持 Markdown）"
                rows={3}
                placeholder="粘贴或摘录原动态的核心内容…"
                value={socBody}
                onChange={setSocBody}
                width="100%"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <TextInput
                  label="发布时间（可选）"
                  placeholder="例如：2026-12-31"
                  value={socDate}
                  onChange={setSocDate}
                  width="100%"
                />
                <TextInput
                  label="互动数据（可选）"
                  placeholder="例如：1.2k 赞 · 320 收藏"
                  value={socStats}
                  onChange={setSocStats}
                  width="100%"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <TextInput
                  label="作者头像 URL（可选）"
                  placeholder="https://..."
                  value={socAvatar}
                  onChange={setSocAvatar}
                  width="100%"
                />
                <TextInput
                  label="配图 URL（可选）"
                  placeholder="https://... 或 /api/files/..."
                  value={socImage}
                  onChange={setSocImage}
                  width="100%"
                />
              </div>
            </VStack>
          )}

          <Divider />

          {/* Live Component Preview */}
          <VStack gap={2} width="100%">
            <Text type="label" color="secondary">
              组件实时预览
            </Text>
            {tab === "attachment" ? (
              <AttachmentCard
                name={attName || "2026 年度设计规范.pdf"}
                url={attUrl || "/api/files/example.pdf"}
                size={attSize || "2.4 MB"}
                type={attType}
                desc={attDesc || "附件说明会展示在这里"}
              />
            ) : tab === "video" ? (
              <VideoCard
                title={vidTitle || "视频卡片预览标题"}
                src={vidSrc}
                poster={vidPoster}
                duration={vidDuration || "04:32"}
                aspect={vidAspect}
                desc={vidDesc || "支持直链视频及 Bilibili / YouTube / Vimeo 内嵌播放"}
              />
            ) : (
              <SocialCard
                author={socAuthor || detectedSocialPlatform.name}
                handle={socHandle || "@username"}
                title={socTitle}
                url={socUrl || "https://x.com"}
                platform={socPlatform === "auto" ? undefined : socPlatform}
                avatar={socAvatar}
                image={socImage}
                date={socDate || "2026-12-31"}
                stats={socStats}
                desc={
                  socBody ||
                  "同一套 :::social 语法，自动识别国内外主流社媒平台并渲染对应视觉风格。"
                }
              />
            )}
          </VStack>

          {/* Generated Markdown Snippet */}
          <VStack gap={1.5} width="100%">
            <Text type="label" color="secondary">
              将插入的 Markdown 语法
            </Text>
            <pre className="w-full overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3 font-mono text-xs text-[var(--color-text-primary)] whitespace-pre-wrap break-all">
              {generatedMarkdown}
            </pre>
          </VStack>
        </VStack>

        <HStack justify="end" gap={2} width="100%">
          <Button
            variant="ghost"
            label="复制语法"
            icon={<Copy className="size-3.5" />}
            onClick={handleCopyMarkdown}
          />
          <Button variant="secondary" label="取消" onClick={onClose} />
          <Button
            variant="primary"
            label="插入到光标处"
            onClick={handleConfirmInsert}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
