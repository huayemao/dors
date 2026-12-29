"use client";

import { useContext, useRef, useState } from "react";
import { notFound } from "next/navigation";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Divider } from "@astryxdesign/core/Divider";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Tokenizer } from "@astryxdesign/core/Tokenizer";

import { CoverImage } from "@/components/CoverImage";
import { PostPicker, type PostPickerItem } from "@/components/Admin/PostPicker";
import { PostContext } from "@/contexts/post";
import { TagsContext } from "@/contexts/tags";
import { getPost } from "@/lib/server/posts";
import { PexelsPhoto } from "@/lib/types/PexelsPhoto";
import { getDateForDateTimeInput } from "@/lib/utils";
import { detectChange } from "./detectChange";

export const dynamic = "force-dynamic";

function SettingCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card padding={4}>
      <VStack gap={3} width="100%">
        <VStack gap={0.5} width="100%">
          <Heading level={4}>{title}</Heading>
          {description ? (
            <Text type="supporting" color="secondary" as="p">
              {description}
            </Text>
          ) : null}
        </VStack>
        <Divider />
        {children}
      </VStack>
    </Card>
  );
}

function submitSettingsForm(
  form: HTMLFormElement | null,
  postId: string,
  setLoading: (loading: boolean) => void
) {
  if (!form) return;
  const hasChanged = detectChange(form);
  if (!hasChanged) {
    alert("没有需要提交的修改");
    return;
  }
  const formData = new FormData(form);
  formData.append("id", postId);
  setLoading(true);
  fetch("/api/updatePost", {
    method: "POST",
    body: formData,
    headers: {
      accept: "application/json",
    },
  })
    .then((res) => {
      if (res.status === 200) {
        alert("修改成功");
      }
    })
    .finally(() => {
      setLoading(false);
    });
}

function CoverImageSetting({
  originalPhoto,
  postId,
  editTime,
}: {
  originalPhoto?:
    | PexelsPhoto
    | { dataURLs: { large: string }; alt?: string; src: { large: string } }
    | undefined;
  postId: string;
  editTime: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [photo, setPhoto] = useState<
    | PexelsPhoto
    | { dataURLs: { large: string }; alt?: string; src: { large: string } }
    | undefined
  >(originalPhoto);
  const [coverUrl, setCoverUrl] = useState(originalPhoto?.src?.large || "");
  const [randomLoading, setRandomLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleRandomPhoto = () => {
    const formData = new FormData();
    formData.append("id", postId);
    formData.append("changePhoto", "on");
    formData.append("updated_at", editTime);
    setRandomLoading(true);
    fetch("/api/updatePost", {
      method: "POST",
      body: formData,
      headers: {
        accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        const nextPost = data.data as Awaited<ReturnType<typeof getPost>>;
        const nextPhoto = nextPost?.cover_image as PexelsPhoto;
        setPhoto(nextPhoto);
        setCoverUrl(nextPhoto?.src?.large || "");
      })
      .finally(() => {
        setRandomLoading(false);
      });
  };

  return (
    <VStack gap={3} width="100%">
      <form ref={formRef} className="w-full">
        <VStack gap={3} width="100%">
          {photo && (
            <VStack
              width="100%"
              className="overflow-hidden rounded-[var(--radius-element,8px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
            >
              <AspectRatio ratio={16 / 9}>
                <CoverImage
                  src={coverUrl || photo}
                  alt={photo.alt || "featured image"}
                  width={480}
                  height={270}
                  className="h-full w-full object-cover"
                />
              </AspectRatio>
            </VStack>
          )}

          <HStack justify="end" width="100%">
            <Button
              size="sm"
              variant="secondary"
              label="随机更换图片"
              isLoading={randomLoading}
              isDisabled={randomLoading}
              onClick={handleRandomPhoto}
            />
          </HStack>

          <TextInput
            type="url"
            label="封面图片地址"
            placeholder="https://..."
            value={coverUrl}
            onChange={(val) => setCoverUrl(val)}
            width="100%"
          />
          <input
            type="hidden"
            id="cover_image_url"
            name="cover_image_url"
            value={coverUrl}
            data-original-value={originalPhoto?.src?.large || ""}
            readOnly
          />
        </VStack>
      </form>

      <Button
        variant="primary"
        width="100%"
        label="保存"
        isLoading={saving}
        isDisabled={saving}
        onClick={() => submitSettingsForm(formRef.current, postId, setSaving)}
      />
    </VStack>
  );
}

function LangSetting({
  postId,
  currentMeta,
}: {
  postId: string;
  currentMeta: unknown;
}) {
  const existingMeta =
    currentMeta && typeof currentMeta === "object" && !Array.isArray(currentMeta)
      ? (currentMeta as Record<string, unknown>)
      : {};
  const initialLang =
    typeof existingMeta.lang === "string" ? existingMeta.lang : "";
  const [lang, setLang] = useState(initialLang);
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    const nextMeta = { ...existingMeta };
    if (lang.trim()) {
      nextMeta.lang = lang.trim();
    } else {
      delete nextMeta.lang;
    }

    const formData = new FormData();
    formData.append("id", postId);
    formData.append("meta", JSON.stringify(nextMeta));
    setLoading(true);
    fetch("/api/updatePost", {
      method: "POST",
      body: formData,
      headers: {
        accept: "application/json",
      },
    })
      .then((res) => {
        if (res.status === 200) {
          alert("修改成功");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <VStack gap={3} width="100%">
      <Selector
        label="页面语言"
        isLabelHidden
        width="100%"
        value={lang}
        onChange={(val) => setLang(val ?? "")}
        options={[
          { value: "", label: "默认（中文 zh-CN）" },
          { value: "zh-CN", label: "简体中文 (zh-CN)" },
          { value: "en", label: "English (en)" },
          { value: "en-US", label: "English - US (en-US)" },
          { value: "ja", label: "日本語 (ja)" },
        ]}
      />
      <Button
        variant="primary"
        width="100%"
        label="保存"
        isLoading={loading}
        isDisabled={loading}
        onClick={handleSave}
      />
    </VStack>
  );
}

function TagsSetting({
  postId,
  initialTags,
  allTags,
}: {
  postId: string;
  initialTags: string[];
  allTags: string[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTags);
  const [saving, setSaving] = useState(false);

  const uniqueTags = Array.from(new Set([...allTags, ...selectedTags])).filter(Boolean);
  const allItems = uniqueTags.map((name) => ({ id: name, label: name }));
  const selectedItems = selectedTags.map((name) => ({ id: name, label: name }));

  const searchSource = {
    search: (query: string) => {
      const q = query.trim().toLowerCase();
      if (!q) return allItems;
      return allItems.filter((item) => item.label.toLowerCase().includes(q));
    },
    bootstrap: () => allItems.slice(0, 12),
  };

  return (
    <VStack gap={3} width="100%">
      <form ref={formRef} className="w-full">
        <select
          multiple
          id="tags"
          name="tags"
          value={selectedTags}
          onChange={() => {}}
          data-original-value={initialTags}
          className="hidden"
        >
          {selectedTags.map((e) => (
            <option value={e} key={e}>
              {e}
            </option>
          ))}
        </select>
        <Tokenizer
          label="标签"
          isLabelHidden
          placeholder="搜索或输入新标签…"
          hasEntriesOnFocus
          hasCreate
          hasClear
          width="100%"
          searchSource={searchSource}
          value={selectedItems}
          onChange={(nextItems) => {
            setSelectedTags(
              Array.from(
                new Set(
                  nextItems
                    .map((item) => item.label.trim())
                    .filter(Boolean)
                )
              )
            );
          }}
        />
      </form>
      <Button
        variant="primary"
        width="100%"
        label="保存"
        isLoading={saving}
        isDisabled={saving}
        onClick={() => submitSettingsForm(formRef.current, postId, setSaving)}
      />
    </VStack>
  );
}

function TimeSetting({
  postId,
  createdAt,
  updatedAt,
}: {
  postId: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const lastModifiedInput = useRef<HTMLInputElement>(null);
  const createdAtInput = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  const initialCreated = getDateForDateTimeInput(createdAt as Date);
  const initialUpdated = getDateForDateTimeInput(updatedAt as Date);

  const syncCreatedTime = () => {
    if (lastModifiedInput.current && createdAtInput.current) {
      lastModifiedInput.current.value = createdAtInput.current.value;
    }
  };

  const useLastEditTime = () => {
    if (lastModifiedInput.current) {
      lastModifiedInput.current.value = initialUpdated;
    }
  };

  return (
    <VStack gap={3} width="100%">
      <form ref={formRef} className="w-full">
        <VStack gap={3} width="100%">
          <Grid columns={{ minWidth: 160, max: 2, repeat: "fill" }} gap={3}>
            <VStack gap={1}>
              <Text type="label">自定义修改时间</Text>
              <input
                ref={lastModifiedInput}
                type="datetime-local"
                id="updated_at"
                name="updated_at"
                defaultValue=""
                data-original-value=""
                className="w-full rounded-[var(--radius-element,8px)] border border-[var(--color-border)] bg-[var(--color-background-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)]"
              />
            </VStack>
            <VStack gap={1}>
              <Text type="label">自定义创建时间</Text>
              <input
                ref={createdAtInput}
                type="datetime-local"
                id="created_at"
                name="created_at"
                defaultValue={initialCreated}
                data-original-value={initialUpdated}
                className="w-full rounded-[var(--radius-element,8px)] border border-[var(--color-border)] bg-[var(--color-background-surface)] px-3 py-2 text-sm text-[var(--color-text-primary)]"
              />
            </VStack>
          </Grid>

          <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
            <Text type="supporting" color="secondary">
              快捷填入修改时间：
            </Text>
            <HStack gap={2} wrap="wrap">
              <Button
                size="sm"
                variant="secondary"
                label="使用上次修改时间"
                onClick={useLastEditTime}
              />
              <Button
                size="sm"
                variant="secondary"
                label="使用创建时间"
                onClick={syncCreatedTime}
              />
            </HStack>
          </HStack>
        </VStack>
      </form>

      <Button
        variant="primary"
        width="100%"
        label="保存"
        isLoading={saving}
        isDisabled={saving}
        onClick={() => submitSettingsForm(formRef.current, postId, setSaving)}
      />
    </VStack>
  );
}

function SlugSetting({
  postId,
  initialSlug,
}: {
  postId: string;
  initialSlug: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [slug, setSlug] = useState(initialSlug);
  const [saving, setSaving] = useState(false);

  return (
    <VStack gap={3} width="100%">
      <form ref={formRef} className="w-full">
        <TextInput
          label="slug"
          isLabelHidden
          placeholder="例如：my-post-slug"
          value={slug}
          onChange={(val) => setSlug(val)}
          width="100%"
        />
        <input
          type="hidden"
          id="slug"
          name="slug"
          value={slug}
          data-original-value={initialSlug}
          readOnly
        />
      </form>
      <Button
        variant="primary"
        width="100%"
        label="保存"
        isLoading={saving}
        isDisabled={saving}
        onClick={() => submitSettingsForm(formRef.current, postId, setSaving)}
      />
    </VStack>
  );
}

function TocSetting({
  postId,
  initialToc,
  initialPosts,
}: {
  postId: string;
  initialToc: string;
  initialPosts?: PostPickerItem[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    initialToc
      .split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n) && n > 0)
  );
  const [saving, setSaving] = useState(false);
  const serializedToc = selectedIds.join(",");

  return (
    <VStack gap={3} width="100%">
      <form ref={formRef} className="w-full">
        <PostPicker
          label="选择并排序目录文章"
          description={
            selectedIds.length > 0
              ? `共 ${selectedIds.length} 篇章节`
              : "搜索文章标题或 ID 添加到知识库目录"
          }
          value={selectedIds}
          onChange={setSelectedIds}
          initialPosts={initialPosts}
        />
        <input
          type="hidden"
          id="toc"
          name="toc"
          value={serializedToc}
          data-original-value={initialToc}
          readOnly
        />
      </form>
      <Button
        variant="primary"
        width="100%"
        label="保存"
        isLoading={saving}
        isDisabled={saving}
        onClick={() => submitSettingsForm(formRef.current, postId, setSaving)}
      />
    </VStack>
  );
}

export default function Settings() {
  const post = useContext(PostContext);
  const tags = useContext(TagsContext);

  if (!post) {
    return notFound();
  }

  const initialTags = post.tags.map((e) => String(e?.name)).sort();
  const initialToc = post.posts?.map((e) => e.id).join(",") || "";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full items-stretch">
      <SettingCard
        title="封面图片"
        description="可更换为随机图片或自定义图片地址"
      >
        <CoverImageSetting
          originalPhoto={post.cover_image as PexelsPhoto}
          postId={String(post.id)}
          editTime={getDateForDateTimeInput(post?.updated_at as Date)}
        />
      </SettingCard>

      <SettingCard title="标签" description="文章可有多个标签">
        <TagsSetting
          postId={String(post.id)}
          initialTags={initialTags}
          allTags={tags.map((e) => e.name as string)}
        />
      </SettingCard>

      <SettingCard
        title="创建 & 修改时间"
        description="修改文章任意属性将默认更新修改时间，可选择自定义修改时间"
      >
        <TimeSetting
          postId={String(post.id)}
          createdAt={post.created_at as Date | null}
          updatedAt={post.updated_at as Date | null}
        />
      </SettingCard>

      <SettingCard title="Slug" description="自定义文章 URL 别名">
        <SlugSetting postId={String(post.id)} initialSlug={post.slug || ""} />
      </SettingCard>

      <SettingCard title="知识库目录" description="搜索并排序要包含在目录中的文章">
        <TocSetting
          postId={String(post.id)}
          initialToc={initialToc}
          initialPosts={(post.posts || []).map((p: any) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            type: p.type,
          }))}
        />
      </SettingCard>

      <SettingCard
        title="页面语言"
        description="为该文章单独配置语言（如 en、zh-CN），页面文案与 meta 标签将采用对应语言"
      >
        <LangSetting postId={String(post.id)} currentMeta={post.meta} />
      </SettingCard>
    </div>
  );
}
