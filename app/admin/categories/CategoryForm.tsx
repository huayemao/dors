"use client";

import { useState, FormEvent, useRef } from "react";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { Upload } from "lucide-react";
import { CoverImage } from "@/components/CoverImage";
import type { Cat } from "@/lib/types/Category";

export interface CategoryEditorFormProps {
  initial?: Cat | null;
  onSuccess: (saved: Cat, isEdit: boolean) => void;
  onCancel: () => void;
}

export function CategoryEditorForm({
  initial,
  onSuccess,
  onCancel,
}: CategoryEditorFormProps) {
  const isEditing = Boolean(initial && initial.id > 0);
  const initialMeta = initial?.meta || {
    icon: "",
    description: "",
    sortIndex: 0,
    coverImage: "",
  };

  const [name, setName] = useState(initial?.name || "");
  const [icon, setIcon] = useState(initialMeta.icon || "");
  const [sortIndex, setSortIndex] = useState(
    initialMeta.sortIndex !== undefined && initialMeta.sortIndex !== null
      ? String(initialMeta.sortIndex)
      : "0"
  );
  const [coverImage, setCoverImage] = useState(initialMeta.coverImage || "");
  const [description, setDescription] = useState(initialMeta.description || "");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadCover = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("files", file);
      const res = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const firstUrl =
        data?.url ||
        data?.files?.[0]?.url ||
        data?.data?.[0]?.url ||
        (data?.data?.[0]?.name ? `/api/files/${data.data[0].id}` : "") ||
        (data?.[0]?.url ?? "");
      if (firstUrl) {
        setCoverImage(firstUrl);
        toast.success("封面图已上传");
      } else {
        toast.error("上传成功但未返回地址，请手动填入 URL");
      }
    } catch {
      toast.error("上传失败，请重试或直接填入图片链接");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("请输入分类名称");
      return;
    }

    const parsedSort = sortIndex.trim() ? Number(sortIndex.trim()) : 0;
    const meta = {
      description: description.trim(),
      icon: icon.trim(),
      sortIndex: Number.isFinite(parsedSort) ? parsedSort : 0,
      coverImage: coverImage.trim(),
    };

    setSubmitting(true);
    try {
      const url = isEditing
        ? `/api/categories/${initial!.id}`
        : "/api/categories";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, meta }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      const saved: Cat = {
        ...(initial || {
          hidden: false,
          created_at: null,
          updated_at: null,
          published_at: null,
          created_by_id: null,
          updated_by_id: null,
          postCount: 0,
        }),
        ...json.data,
        postCount: initial?.postCount ?? 0,
        hidden: initial?.hidden ?? false,
      };
      toast.success(isEditing ? "分类已更新" : "分类已创建");
      onSuccess(saved, isEditing);
    } catch {
      toast.error("保存失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <VStack gap={4} width="100%">
        <Grid columns={{ minWidth: 200, max: 2, repeat: "fill" }} gap={4}>
          <TextInput
            label="分类名称"
            isRequired
            placeholder="例如：技术、生产力、生活"
            width="100%"
            value={name}
            onChange={setName}
          />
          <TextInput
            label="排序权重"
            inputMode="numeric"
            description="数值越大，在首页与导航越靠前"
            placeholder="0"
            width="100%"
            value={sortIndex}
            onChange={setSortIndex}
          />
        </Grid>

        <Grid columns={{ minWidth: 200, max: 2, repeat: "fill" }} gap={4}>
          <TextInput
            label="图标名称"
            placeholder="例如：code、book、compass"
            width="100%"
            value={icon}
            onChange={setIcon}
          />
          <VStack gap={1.5} width="100%">
            <TextInput
              label="封面图片 URL"
              type="url"
              placeholder="https://... 或 /img/..."
              description="用于首页 4 列分类卡片展示（16:9）"
              width="100%"
              hasClear
              value={coverImage}
              onChange={setCoverImage}
            />
            <HStack gap={2} vAlign="center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  handleUploadCover(e.target.files?.[0] || null)
                }
              />
              <Button
                label={uploading ? "上传中..." : "上传本地图片"}
                variant="secondary"
                size="sm"
                isLoading={uploading}
                icon={<Icon icon={Upload} size="xsm" />}
                onClick={() => fileInputRef.current?.click()}
              />
            </HStack>
          </VStack>
        </Grid>

        {coverImage.trim() && (
          <Card padding={0} maxWidth={360}>
            <VStack gap={0}>
              <AspectRatio ratio={16 / 9} fit="cover">
                <CoverImage
                  src={coverImage.trim()}
                  alt={name || "分类封面预览"}
                  width={360}
                  height={202}
                />
              </AspectRatio>
              <HStack padding={2} justify="between" vAlign="center">
                <Text type="supporting" color="secondary">
                  封面实时预览（16:9）
                </Text>
              </HStack>
            </VStack>
          </Card>
        )}

        <TextArea
          label="分类描述"
          placeholder="一句话介绍该分类包含的内容，将显示在首页分类卡片下方"
          rows={3}
          width="100%"
          value={description}
          onChange={setDescription}
        />

        <Divider />

        <HStack justify="end" gap={2} width="100%">
          <Button
            label="取消"
            variant="secondary"
            onClick={onCancel}
            isDisabled={submitting}
          />
          <Button
            type="submit"
            label={isEditing ? "保存修改" : "创建分类"}
            variant="primary"
            isLoading={submitting}
            isDisabled={!name.trim()}
          />
        </HStack>
      </VStack>
    </form>
  );
}
