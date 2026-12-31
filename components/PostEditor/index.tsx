"use client";

import {
  FormEventHandler,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Outlet,
  RouterProvider,
  createBrowserRouter,
  useNavigate,
} from "react-router-dom";
import {
  Code2,
  ExternalLink,
  Film,
  Lock,
  Paperclip,
  Settings,
  Share2,
  Table2,
  TimerReset,
} from "lucide-react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Selector } from "@astryxdesign/core/Selector";
import { Divider } from "@astryxdesign/core/Divider";
import {
  ToggleButton,
  ToggleButtonGroup,
} from "@astryxdesign/core/ToggleButton";

import { CategoriesContext } from "@/contexts/categories";
import { getPost } from "@/lib/server/posts";
import { getDateForDateTimeInput } from "@/lib/utils";
import { DatabaseView } from "@/components/Database/DatabaseView";
import {
  createDefaultDatabaseDocument,
  serializeDatabaseToMarkdown,
} from "@/lib/isomorphic/database";
import SettingsComponent from "./Settings";
import { AddAction, addActionRoutes } from "./AddAction";
import {
  InsertComponentModal,
  type InsertComponentTab,
} from "./InsertComponentModal";
import { withModal } from "./withModal";
import { detectChange } from "./detectChange";

const DEFAULT_CATEGORY_ID = 3;

const POST_TYPE_OPTIONS = [
  { label: "普通", value: "normal" },
  { label: "收藏夹", value: "collection" },
  { label: "月度随记", value: "diary-collection" },
  { label: "页面", value: "page" },
  { label: "知识库", value: "book" },
  { label: "数据表", value: "database" },
  { label: "小工具", value: "tool" },
];

function PostEditor(props: PostEditorProps) {
  const routes = createBrowserRouter(
    [
      {
        path: "/",
        element: <PostEditorContent {...props} />,
        children: [
          {
            path: "settings",
            Component: withModal(SettingsComponent, "设置"),
          },
          ...addActionRoutes,
        ],
      },
    ],
    { basename: props.basePath }
  );

  return <RouterProvider router={routes} />;
}

export default PostEditor;

export type PostEditorProps = {
  post: Awaited<ReturnType<typeof getPost>>;
  mdxContent?: any;
  basePath: string;
  defaultType?: string;
};

function handleOnBeforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = true;
}

export function PostEditorContent({
  post,
  mdxContent,
  defaultType,
}: PostEditorProps) {
  const categories = useContext(CategoriesContext);
  const navigate = useNavigate();

  const initialCategoryId = useMemo(() => {
    const cid = post?.posts_category_links?.[0]?.category_id;
    return cid ? String(cid) : String(DEFAULT_CATEGORY_ID);
  }, [post]);

  const initialPostType = useMemo(
    () => post?.type || defaultType || "normal",
    [post, defaultType]
  );

  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [postType, setPostType] = useState(initialPostType);
  const [databaseEditorMode, setDatabaseEditorMode] = useState<"visual" | "raw">(
    "visual"
  );
  const [reserveUpdateTime, setReserveUpdateTime] = useState(false);
  const [isProtected, setProtected] = useState(post?.protected || false);
  const [content, setContent] = useState(() => {
    if (post?.content) return post.content;
    if (initialPostType === "database") {
      return serializeDatabaseToMarkdown(createDefaultDatabaseDocument());
    }
    return "";
  });
  const [saving, setSaving] = useState(false);
  const [insertModalOpen, setInsertModalOpen] = useState(false);
  const [insertModalTab, setInsertModalTab] =
    useState<InsertComponentTab>("attachment");
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const openInsertModal = (tab: InsertComponentTab) => {
    setInsertModalTab(tab);
    setInsertModalOpen(true);
  };

  const insertMarkdownAtCursor = (snippet: string) => {
    const el = contentTextareaRef.current;
    const trimmedSnippet = snippet.trim();
    if (!trimmedSnippet) return;

    if (!el) {
      setContent((prev) =>
        prev ? `${prev.replace(/\s+$/, "")}\n\n${trimmedSnippet}\n` : `${trimmedSnippet}\n`
      );
      return;
    }

    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const prefix = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const suffix = after.length === 0 ? "\n" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
    const nextContent = `${before}${prefix}${trimmedSnippet}${suffix}${after}`;
    const nextCursor = before.length + prefix.length + trimmedSnippet.length;

    setContent(nextContent);
    requestAnimationFrame(() => {
      if (contentTextareaRef.current) {
        contentTextareaRef.current.focus();
        contentTextareaRef.current.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const syncTextareaHeight = () => {
    const el = contentTextareaRef.current;
    if (!el) return;

    // Save scroll positions of window and any scrollable ancestors (e.g. AppShell main pane)
    // so temporarily setting height="auto" never causes the page to jump to the top.
    const winScrollX = window.scrollX;
    const winScrollY = window.scrollY;
    const ancestorScrolls: Array<{ node: HTMLElement; top: number; left: number }> = [];
    let parent = el.parentElement;
    while (parent) {
      if (parent.scrollTop > 0 || parent.scrollLeft > 0) {
        ancestorScrolls.push({
          node: parent,
          top: parent.scrollTop,
          left: parent.scrollLeft,
        });
      }
      parent = parent.parentElement;
    }

    el.style.height = "auto";
    const nextHeight = Math.max(el.scrollHeight + 12, 420);
    el.style.height = `${nextHeight}px`;

    for (const item of ancestorScrolls) {
      item.node.scrollTop = item.top;
      item.node.scrollLeft = item.left;
    }
    if (window.scrollX !== winScrollX || window.scrollY !== winScrollY) {
      window.scrollTo(winScrollX, winScrollY);
    }
  };

  const categoryOptions = useMemo(
    () =>
      categories.map((e) => ({
        value: String(e.id),
        label: e.name || `分类 ${e.id}`,
      })),
    [categories]
  );

  const handleOnSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    setSaving(true);
    if (post) {
      const changed = detectChange(e.target as HTMLFormElement);
      if (!changed) {
        e.preventDefault();
        alert("尚未修改内容");
        setSaving(false);
        return;
      }
    }
    window.removeEventListener("beforeunload", handleOnBeforeUnload);
  };

  useEffect(() => {
    window.addEventListener("beforeunload", handleOnBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleOnBeforeUnload);
    };
  }, []);

  useLayoutEffect(() => {
    syncTextareaHeight();
  }, [content, postType, databaseEditorMode]);

  useEffect(() => {
    window.addEventListener("resize", syncTextareaHeight);
    return () => {
      window.removeEventListener("resize", syncTextareaHeight);
    };
  }, []);

  return (
    <>
      <form
        id="post_form"
        className={
          postType === "database"
            ? "w-full max-w-6xl mx-auto"
            : "w-full max-w-4xl mx-auto"
        }
        action={post ? "/api/updatePost" : "/api/createPost"}
        method="POST"
        onSubmit={handleOnSubmit}
      >
        <VStack gap={4} width="100%">
          {/* Sticky Astryx Editor Toolbar */}
          <Card
            padding={3}
            className="w-full sticky top-2 z-20 shadow-sm"
          >
            <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Selector
                  label="分类"
                  isLabelHidden
                  size="sm"
                  width={132}
                  options={categoryOptions}
                  value={categoryId}
                  onChange={(val) => {
                    if (val) setCategoryId(val);
                  }}
                />
                <input
                  readOnly
                  type="hidden"
                  name="category_id"
                  id="category_id"
                  data-original-value={initialCategoryId}
                  value={categoryId}
                />

                <Selector
                  label="类型"
                  isLabelHidden
                  size="sm"
                  width={116}
                  options={POST_TYPE_OPTIONS}
                  value={postType}
                  onChange={(val) => {
                    if (val) {
                      setPostType(val);
                      if (val === "database" && !content.trim()) {
                        setContent(
                          serializeDatabaseToMarkdown(
                            createDefaultDatabaseDocument()
                          )
                        );
                      }
                    }
                  }}
                />
                <input
                  readOnly
                  type="hidden"
                  name="type"
                  id="type"
                  data-original-value={initialPostType}
                  value={postType}
                />

                <IconButton
                  size="sm"
                  variant={isProtected ? "primary" : "secondary"}
                  label={isProtected ? "已设为私密" : "设为私密"}
                  tooltip={isProtected ? "当前为私密文章，点击设为公开" : "点击设为私密文章"}
                  icon={<Lock className="size-4" />}
                  onClick={() => setProtected((v) => !v)}
                />
                <input
                  type="hidden"
                  id="protected"
                  name="protected"
                  data-original-value={post?.protected ? "on" : "off"}
                  value={isProtected ? "on" : "off"}
                  readOnly
                />
              </HStack>

              <HStack gap={1.5} vAlign="center">
                <IconButton
                  size="sm"
                  variant="secondary"
                  label="插入附件"
                  tooltip="插入附件卡片 (::attachment)"
                  icon={<Paperclip className="size-4" />}
                  onClick={() => openInsertModal("attachment")}
                />
                <IconButton
                  size="sm"
                  variant="secondary"
                  label="插入视频卡片"
                  tooltip="插入视频卡片 (::video)"
                  icon={<Film className="size-4" />}
                  onClick={() => openInsertModal("video")}
                />
                <IconButton
                  size="sm"
                  variant="secondary"
                  label="插入社媒卡片"
                  tooltip="插入社媒卡片 (:::social)"
                  icon={<Share2 className="size-4" />}
                  onClick={() => openInsertModal("social")}
                />
                <AddAction onOpenInsert={openInsertModal} />

                {post && (
                  <>
                    <IconButton
                      size="sm"
                      variant="secondary"
                      label="文章设置"
                      tooltip="封面、标签、时间、Slug 与语言"
                      icon={<Settings className="size-4" />}
                      onClick={() => navigate("./settings")}
                    />
                    <IconButton
                      size="sm"
                      variant={reserveUpdateTime ? "primary" : "secondary"}
                      label={reserveUpdateTime ? "保留原更新时间" : "保留更新时间"}
                      tooltip={
                        reserveUpdateTime
                          ? "保存时将保留原更新时间"
                          : "点击在保存时保留原更新时间"
                      }
                      icon={<TimerReset className="size-4" />}
                      onClick={() => setReserveUpdateTime((v) => !v)}
                    />
                    <input
                      type="hidden"
                      disabled={!reserveUpdateTime}
                      id="updated_at"
                      name="updated_at"
                      data-original-value={getDateForDateTimeInput(
                        post.updated_at as Date
                      )}
                      defaultValue={getDateForDateTimeInput(
                        post.updated_at as Date
                      )}
                    />
                  </>
                )}
              </HStack>
            </HStack>
          </Card>

          {/* Main Writing Sheet */}
          <Card padding={6} className="w-full">
            {post && (
              <input
                type="hidden"
                name="id"
                id="id"
                defaultValue={post.id}
                data-original-value={post.id}
              />
            )}

            <VStack gap={4} width="100%">
              <VStack gap={2} width="100%">
                <input
                  id="title"
                  name="title"
                  placeholder="标题"
                  type="text"
                  data-original-value={post?.title || ""}
                  defaultValue={post?.title || ""}
                  className="w-full border-0 bg-transparent px-0 text-3xl font-bold tracking-tight text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:ring-0"
                />
                <textarea
                  id="excerpt"
                  name="excerpt"
                  rows={2}
                  placeholder="摘要"
                  data-original-value={post?.excerpt || ""}
                  defaultValue={post?.excerpt || ""}
                  className="w-full resize-none border-0 bg-transparent px-0 text-base text-[var(--color-text-secondary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:ring-0"
                />
              </VStack>

              <Divider />

              {postType === "database" && (
                <HStack justify="between" vAlign="center" wrap="wrap" gap={2} width="100%">
                  <ToggleButtonGroup
                    type="single"
                    label="编辑模式"
                    size="sm"
                    value={databaseEditorMode}
                    onChange={(val) => {
                      if (val === "visual" || val === "raw") {
                        setDatabaseEditorMode(val);
                      }
                    }}
                  >
                    <ToggleButton
                      value="visual"
                      label="可视化数据表"
                      icon={<Table2 className="size-3.5" />}
                    />
                    <ToggleButton
                      value="raw"
                      label="原始 Markdown"
                      icon={<Code2 className="size-3.5" />}
                    />
                  </ToggleButtonGroup>
                </HStack>
              )}

              {postType === "database" && databaseEditorMode === "visual" ? (
                <VStack width="100%" gap={2}>
                  <DatabaseView
                    initialContent={content}
                    editable
                    onContentChange={(nextMd) => setContent(nextMd)}
                  />
                  <textarea
                    id="content"
                    name="content"
                    value={content}
                    data-original-value={post?.content || ""}
                    onChange={(e) => setContent(e.currentTarget.value)}
                    className="hidden"
                  />
                </VStack>
              ) : (
                <textarea
                  ref={contentTextareaRef}
                  id="content"
                  name="content"
                  rows={18}
                  placeholder={
                    postType === "database"
                      ? "粘贴或编辑标准 Markdown 表格数据…"
                      : "开始书写正文（支持 Markdown / MDX）…"
                  }
                  value={content}
                  data-original-value={post?.content || ""}
                  onChange={(e) => {
                    setContent(e.currentTarget.value);
                  }}
                  className="w-full min-h-[52vh] resize-y overflow-y-auto border-0 bg-transparent px-0 font-mono text-[15px] leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:ring-0"
                />
              )}
            </VStack>
          </Card>

          {/* Sticky Bottom Save Bar */}
          <HStack
            justify="end"
            vAlign="center"
            gap={2}
            width="100%"
            className="sticky bottom-0 z-10 py-3"
          >
            {post && (
              <Button
                variant="secondary"
                size="md"
                label="查看文章"
                href={`/posts/${post.id}`}
                target="_blank"
                rel="noopener noreferrer"
                endContent={<ExternalLink className="size-3.5" />}
              />
            )}
            <Button
              type="submit"
              size="md"
              form="post_form"
              variant="primary"
              label={saving ? "保存中…" : "保存"}
              isLoading={saving}
              isDisabled={saving}
            />
          </HStack>

          {mdxContent}
        </VStack>
      </form>
      <InsertComponentModal
        isOpen={insertModalOpen}
        initialTab={insertModalTab}
        onClose={() => setInsertModalOpen(false)}
        onInsert={insertMarkdownAtCursor}
      />
      <Outlet />
    </>
  );
}
