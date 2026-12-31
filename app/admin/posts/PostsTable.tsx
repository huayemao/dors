"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Star } from "lucide-react";
import { Table, pixel } from "@astryxdesign/core/Table";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { Icon } from "@astryxdesign/core/Icon";
import { getDateString } from "@/lib/utils";
import { CoverImage } from "@/components/CoverImage";

export type AdminPostRow = {
  id: number;
  title: string | null;
  slug: string | null;
  excerpt: string | null;
  type: string;
  protected: boolean;
  isFeatured: boolean;
  category: {
    id: number;
    name: string | null;
    hidden?: boolean;
  } | null;
  created_at: Date | string | null;
  updated_at: Date | string | null;
  cover_image: any;
};

const TYPE_LABELS: Record<string, string> = {
  normal: "文章",
  book: "知识库",
  database: "数据表",
  tool: "小工具",
  page: "页面",
  collection: "合集",
  "diary-collection": "日记",
};

export function PostsTable({
  posts,
  sort = "updated_desc",
}: {
  posts: AdminPostRow[];
  sort?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const applyFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set(key, value);
    params.delete("page");
    router.push(`/admin/posts?${params.toString()}`);
  };

  const isCreatedSort = sort === "created_desc" || sort === "created_asc";

  const columns = [
    {
      key: "id",
      header: "ID",
      width: pixel(72),
      renderCell: (row: AdminPostRow) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          #{row.id}
        </Text>
      ),
    },
    {
      key: "cover",
      header: "封面",
      width: pixel(92),
      renderCell: (row: AdminPostRow) => (
        <Card padding={0} width={68} variant="muted">
          <AspectRatio ratio={16 / 10} fit="cover">
            <CoverImage
              src={row.cover_image}
              fallbackSrc={`/img/covers/cover-${(Math.abs(row.id) % 6) + 1}.svg`}
              alt={row.title || "封面"}
              width={136}
              height={85}
            />
          </AspectRatio>
        </Card>
      ),
    },
    {
      key: "title",
      header: "标题",
      renderCell: (row: AdminPostRow) => (
        <VStack gap={0.5} hAlign="start">
          <Link href={`/admin/posts/${row.id}`} color="primary" weight="medium">
            {row.title || `未命名 (#${row.id})`}
          </Link>
          {row.slug ? (
            <Text type="supporting" color="secondary">
              /{row.slug}
            </Text>
          ) : null}
        </VStack>
      ),
    },
    {
      key: "category",
      header: "分类",
      width: pixel(136),
      renderCell: (row: AdminPostRow) =>
        row.category ? (
          <Token
            size="sm"
            color={row.category.hidden ? "gray" : "default"}
            label={
              row.category.hidden
                ? `${row.category.name || `#${row.category.id}`} · 隐藏`
                : row.category.name || `#${row.category.id}`
            }
            onClick={() => applyFilter("category", String(row.category!.id))}
          />
        ) : (
          <Text type="supporting" color="secondary">
            未分类
          </Text>
        ),
    },
    {
      key: "type",
      header: "类型",
      width: pixel(88),
      renderCell: (row: AdminPostRow) => (
        <Badge
          variant={
            row.type === "book"
              ? "info"
              : row.type === "tool" || row.type === "database"
                ? "success"
                : "neutral"
          }
          label={TYPE_LABELS[row.type] || row.type}
        />
      ),
    },
    {
      key: "attributes",
      header: "属性",
      width: pixel(132),
      renderCell: (row: AdminPostRow) =>
        row.protected || row.isFeatured ? (
          <HStack gap={1.5} wrap="wrap" vAlign="center">
            {row.protected ? (
              <Badge
                variant="warning"
                label="私密"
                icon={<Icon icon={Lock} size="xsm" />}
              />
            ) : null}
            {row.isFeatured ? (
              <Badge
                variant="info"
                label="精选"
                icon={<Icon icon={Star} size="xsm" />}
              />
            ) : null}
          </HStack>
        ) : (
          <Text type="supporting" color="secondary">
            公开
          </Text>
        ),
    },
    {
      key: "time",
      header: isCreatedSort ? "创建时间" : "更新时间",
      width: pixel(116),
      renderCell: (row: AdminPostRow) => {
        const dateVal = isCreatedSort ? row.created_at : row.updated_at;
        return (
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {dateVal ? getDateString(new Date(dateVal)) : "-"}
          </Text>
        );
      },
    },
    {
      key: "actions",
      header: "操作",
      width: pixel(140),
      renderCell: (row: AdminPostRow) => (
        <HStack gap={1.5} vAlign="center">
          <Button
            label="编辑"
            variant="secondary"
            size="sm"
            href={`/admin/posts/${row.id}`}
          />
          <Button
            label="查看"
            variant="ghost"
            size="sm"
            href={
              row.protected
                ? `/protected/${row.id}`
                : `/posts/${row.slug || row.id}`
            }
            target="_blank"
            rel="noopener noreferrer"
          />
        </HStack>
      ),
    },
  ];

  return (
    <Table
      data={posts}
      columns={columns}
      idKey="id"
      density="balanced"
      dividers="rows"
      hasHover
      emptyState={
        <EmptyState
          isCompact
          title="没有匹配的文章"
          description="尝试调整筛选条件或搜索关键词，或点击右上角「创建内容」。"
        />
      }
    />
  );
}
