"use client";

import { useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Link } from "@astryxdesign/core/Link";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Table, pixel } from "@astryxdesign/core/Table";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { Plus } from "lucide-react";
import { CategoriesContext } from "@/contexts/categories";
import { CoverImage } from "@/components/CoverImage";
import { Cat } from "@/lib/types/Category";
import { CategoryEditorForm } from "./CategoryForm";

export default function CategoriesPage() {
  const router = useRouter();
  const initialCats = useContext(CategoriesContext);
  const [cats, setCats] = useState<Cat[]>((initialCats as Cat[]) || []);
  const [search, setSearch] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Cat | null>(null);
  const [deletingCat, setDeletingCat] = useState<Cat | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setCats((initialCats as Cat[]) || []);
  }, [initialCats]);

  const filteredCats = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...cats].sort(
      (a, b) => (b.meta?.sortIndex || 0) - (a.meta?.sortIndex || 0)
    );
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.meta?.description || "").toLowerCase().includes(q)
    );
  }, [cats, search]);

  const openCreate = () => {
    setEditingCat(null);
    setIsEditorOpen(true);
  };

  const openEdit = (cat: Cat) => {
    setEditingCat(cat);
    setIsEditorOpen(true);
  };

  const handleSaved = (saved: Cat, isEdit: boolean) => {
    setCats((prev) =>
      isEdit
        ? prev.map((c) => (c.id === saved.id ? saved : c))
        : [saved, ...prev]
    );
    setIsEditorOpen(false);
    setEditingCat(null);
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deletingCat) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/categories/${deletingCat.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setCats((prev) => prev.filter((c) => c.id !== deletingCat.id));
      toast.success(`已删除分类「${deletingCat.name || deletingCat.id}」`);
      setDeletingCat(null);
      router.refresh();
    } catch {
      toast.error("删除失败，请稍后重试");
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: "sortIndex",
      header: "排序",
      width: pixel(72),
      renderCell: (row: Cat) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {row.meta?.sortIndex ?? 0}
        </Text>
      ),
    },
    {
      key: "cover",
      header: "封面",
      width: pixel(116),
      renderCell: (row: Cat) => (
        <Card padding={0} width={84} variant="muted">
          <AspectRatio ratio={16 / 9} fit="cover">
            <CoverImage
              src={row.meta?.coverImage}
              fallbackSrc={`/img/covers/cover-${(Math.abs(row.id) % 6) + 1}.svg`}
              alt={row.name || "分类封面"}
              width={168}
              height={94}
            />
          </AspectRatio>
        </Card>
      ),
    },
    {
      key: "name",
      header: "名称",
      width: pixel(160),
      renderCell: (row: Cat) => (
        <Button
          label={row.name || `#${row.id}`}
          variant="ghost"
          size="sm"
          onClick={() => openEdit(row)}
        />
      ),
    },
    {
      key: "description",
      header: "描述",
      renderCell: (row: Cat) => (
        <Text type="supporting" color="secondary" maxLines={2}>
          {row.meta?.description || "暂无描述"}
        </Text>
      ),
    },
    {
      key: "postCount",
      header: "文章数",
      width: pixel(84),
      renderCell: (row: Cat) => (
        <Text type="supporting" hasTabularNumbers>
          {row.postCount ?? 0}
        </Text>
      ),
    },
    {
      key: "status",
      header: "状态",
      width: pixel(88),
      renderCell: (row: Cat) => (
        <Badge
          variant={row.hidden ? "neutral" : "success"}
          label={row.hidden ? "隐藏" : "显示"}
        />
      ),
    },
    {
      key: "actions",
      header: "操作",
      width: pixel(210),
      renderCell: (row: Cat) => (
        <HStack gap={1.5} vAlign="center">
          <Button
            label="编辑"
            variant="secondary"
            size="sm"
            onClick={() => openEdit(row)}
          />
          <Button
            label="查看"
            variant="ghost"
            size="sm"
            href={`/categories/${row.id}`}
            target="_blank"
            rel="noopener noreferrer"
          />
          <Button
            label="删除"
            variant="destructive"
            size="sm"
            onClick={() => setDeletingCat(row)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={5} width="100%" maxWidth={1280}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
        <VStack gap={1} hAlign="start">
          <Heading level={1}>分类管理</Heading>
          <Text type="supporting" color="secondary">
            配置分类封面图（16:9）、描述、排序权重与前台展示状态；显隐规则可在{" "}
            <Link href="/admin/settings?tab=categories">站点设置</Link> 中调整
          </Text>
        </VStack>

        <Button
          label="新建分类"
          variant="primary"
          icon={<Icon icon={Plus} size="sm" />}
          onClick={openCreate}
        />
      </HStack>

      <Card padding={0}>
        <VStack gap={0} width="100%">
          <HStack
            padding={4}
            justify="between"
            vAlign="center"
            wrap="wrap"
            gap={3}
          >
            <TextInput
              type="search"
              label="搜索分类"
              isLabelHidden
              placeholder="搜索分类名称或描述..."
              startIcon="search"
              hasClear
              width={320}
              value={search}
              onChange={setSearch}
            />
            <Text type="supporting" color="secondary" hasTabularNumbers>
              共 {filteredCats.length} 个分类
            </Text>
          </HStack>

          <Divider />

          <Table
            data={filteredCats}
            columns={columns}
            idKey="id"
            density="balanced"
            dividers="rows"
            hasHover
            emptyState={
              <EmptyState
                isCompact
                title="没有找到匹配的分类"
                description="尝试清空搜索词，或点击右上角「新建分类」。"
              />
            }
          />
        </VStack>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog
        isOpen={isEditorOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsEditorOpen(false);
            setEditingCat(null);
          }
        }}
        purpose="form"
        width={640}
        padding={5}
      >
        <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
          <DialogHeader
            title={editingCat ? `编辑分类：${editingCat.name}` : "新建分类"}
            subtitle="保存后首页 4 列分类卡片与专栏列表将自动刷新"
            onOpenChange={(open) => {
              if (!open) {
                setIsEditorOpen(false);
                setEditingCat(null);
              }
            }}
          />
          <VStack isScrollable width="100%" className="min-h-0 flex-1 pr-1">
            <CategoryEditorForm
              key={editingCat ? String(editingCat.id) : "new"}
              initial={editingCat}
              onSuccess={handleSaved}
              onCancel={() => {
                setIsEditorOpen(false);
                setEditingCat(null);
              }}
            />
          </VStack>
        </VStack>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(deletingCat)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeletingCat(null);
          }
        }}
        purpose="required"
        width={420}
        padding={5}
      >
        <VStack gap={4} width="100%">
          <DialogHeader
            title="确认删除分类"
            subtitle={
              deletingCat
                ? `即将删除分类「${deletingCat.name || deletingCat.id}」`
                : undefined
            }
            onOpenChange={(open) => {
              if (!open && !isDeleting) {
                setDeletingCat(null);
              }
            }}
          />
          <Text color="secondary" as="p">
            删除后仅会解除该分类与文章的关联关系，不会删除文章本身
            {deletingCat?.postCount
              ? `（当前关联 ${deletingCat.postCount} 篇文章）。`
              : "。"}
          </Text>
          <HStack justify="end" gap={2} width="100%">
            <Button
              label="取消"
              variant="secondary"
              isDisabled={isDeleting}
              onClick={() => setDeletingCat(null)}
            />
            <Button
              label="确认删除"
              variant="destructive"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
            />
          </HStack>
        </VStack>
      </Dialog>
    </VStack>
  );
}
