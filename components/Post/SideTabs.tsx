"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Code2, Copy, MessageSquare, PenLine } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import type { Toc } from "@stefanprobst/rehype-extract-toc";

import { ShareButton } from "../ShareButton";
import TOC, { flattenTocToOutline } from "./toc";
import { getPostLang, getPostStrings } from "@/lib/isomorphic/postLocale";

interface AsideProps {
  post: any;
  posts?: any[];
  toc?: Toc | null;
  canEdit?: boolean;
  onNavigate?: () => void;
}

function CopyActionIconButton({
  getValue,
  copyLabel,
  copiedLabel,
}: {
  getValue: () => string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard?.writeText(getValue());
      setIsCopied(true);
    } catch {
      // Ignore clipboard failures
    }
  }, [getValue]);

  const label = isCopied ? copiedLabel : copyLabel;

  return (
    <IconButton
      size="sm"
      variant="ghost"
      label={label}
      tooltip={label}
      icon={isCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      onClick={handleCopy}
    />
  );
}

function CopyMarkdownButton({
  content,
  copyLabel,
  copiedLabel,
}: {
  content: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard?.writeText(content);
      setIsCopied(true);
    } catch {
      // Ignore clipboard failures
    }
  }, [content]);

  return (
    <Button
      size="sm"
      variant="secondary"
      label={isCopied ? copiedLabel : copyLabel}
      icon={isCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      onClick={handleCopy}
    />
  );
}

export default function Aside({ post, posts, toc, canEdit = false }: AsideProps) {
  return (
    <VStack
      as="aside"
      gap={5}
      width={232}
      className="hidden lg:flex shrink-0 sticky top-[calc(var(--appshell-header-height,64px)+24px)] self-start print:hidden"
    >
      <SimpleAside post={post} posts={posts} toc={toc} canEdit={canEdit} />
    </VStack>
  );
}

export function SimpleAside({
  post,
  posts,
  toc,
  canEdit = false,
  onNavigate,
}: AsideProps) {
  const lang = getPostLang(post?.meta);
  const strings = getPostStrings(lang);
  const outlineItems = useMemo(() => flattenTocToOutline(toc), [toc]);
  const hasOutline = outlineItems.length > 0;

  return (
    <VStack gap={4} width="100%">
      {hasOutline && (
        <>
          <VStack gap={2} width="100%">
            <Text type="label" color="secondary" display="block">
              {strings.outline}
            </Text>
            <VStack
              width="100%"
              isScrollable
              className="max-h-[calc(100dvh-280px)]"
            >
              <TOC
                items={outlineItems}
                label={strings.outline}
                onNavigateStart={() => onNavigate?.()}
              />
            </VStack>
          </VStack>
          <Divider />
        </>
      )}

      <ActionTabs post={post} posts={posts} toc={toc} canEdit={canEdit} />
    </VStack>
  );
}

export function ActionTabs({ post, canEdit = false }: AsideProps) {
  const [markdownOpen, setMarkdownOpen] = useState(false);
  const lang = getPostLang(post?.meta);
  const strings = getPostStrings(lang);

  const identifierText = post?.slug
    ? strings.slugLabel(post.slug)
    : strings.idLabel(post?.id ?? "");
  const identifierValue = String(post?.slug || post?.id || "");
  const rawContent = String(post?.content || "");

  return (
    <VStack gap={3} width="100%">
      <HStack justify="between" vAlign="center" gap={2} width="100%">
        <Text
          type="code"
          color="secondary"
          display="block"
          maxLines={1}
          className="min-w-0 flex-1"
        >
          {identifierText}
        </Text>
        <CopyActionIconButton
          getValue={() => identifierValue}
          copyLabel={strings.copy}
          copiedLabel={strings.copied}
        />
      </HStack>

      <HStack gap={1.5} wrap="wrap" vAlign="center">
        <ShareButton
          options={{
            title: post?.title,
            text: post?.excerpt,
          }}
          label={strings.share}
          copiedLabel={strings.shareCopied}
          size="sm"
        />
        {canEdit && (
          <IconButton
            size="sm"
            variant="secondary"
            label={strings.edit}
            tooltip={strings.edit}
            href={`/admin/posts/${post?.id}`}
            icon={<PenLine className="size-4" />}
          />
        )}
        <IconButton
          size="sm"
          variant="secondary"
          label={strings.comment}
          tooltip={strings.comment}
          href={`https://www.yuque.com/huayemao/yuque/dc_${post?.id}`}
          target="_blank"
          rel="noopener noreferrer"
          icon={<MessageSquare className="size-4" />}
        />
        <IconButton
          size="sm"
          variant="secondary"
          label={strings.viewMarkdown}
          tooltip={strings.viewMarkdown}
          icon={<Code2 className="size-4" />}
          onClick={() => setMarkdownOpen(true)}
        />
      </HStack>

      <Dialog
        isOpen={markdownOpen}
        onOpenChange={setMarkdownOpen}
        width={760}
        maxHeight="80dvh"
        padding={5}
      >
        <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
          <DialogHeader
            title={post?.title || strings.viewMarkdown}
            subtitle={strings.markdownSubtitle}
            hasDivider
            onOpenChange={setMarkdownOpen}
            endContent={
              <CopyMarkdownButton
                content={rawContent}
                copyLabel={strings.copy}
                copiedLabel={strings.copied}
              />
            }
          />
          <VStack isScrollable width="100%" className="min-h-0 flex-1 pr-1">
            <pre className="w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[var(--color-text-primary)] bg-[var(--color-background-muted)] border border-[var(--color-border)] rounded-[var(--radius-element,8px)] p-4">
              {rawContent}
            </pre>
          </VStack>
        </VStack>
      </Dialog>
    </VStack>
  );
}
