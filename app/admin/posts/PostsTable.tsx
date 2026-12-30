"use client";

import { Table, pixel } from "@astryxdesign/core/Table";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Badge } from "@astryxdesign/core/Badge";
import { getDateString } from "@/lib/utils";
import { CoverImage } from "@/components/CoverImage";

type AdminPostRow = {
  id: number;
  title: string | null;
  excerpt: string | null;
  type: string;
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

export function PostsTable({ posts }: { posts: AdminPostRow[] }) {
  const rows: AdminPostRow[] = posts.map((e) => ({
    id: e.id,
    title: e.title,
    excerpt: e.excerpt,
    type: e.type,
    cover_image: e.cover_image,
    created_at: e.created_at,
    updated_at: e.updated_at,
  }));

  const columns = [
    {
      key: "id",
      header: "ID",
      width: pixel(76),
      renderCell: (row: AdminPostRow) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          #{row.id}
        </Text>
      ),
    },
    {
      key: "cover",
      header: "封面",
      width: pixel(104),
      renderCell: (row: AdminPostRow) => (
        <Card padding={0} width={72} variant="muted">
          <AspectRatio ratio={16 / 10} fit="cover">
            <CoverImage
              src={row.cover_image}
              fallbackSrc={`/img/covers/cover-${(Math.abs(row.id) % 6) + 1}.svg`}
              alt={row.title || "封面"}
              width={144}
              height={90}
            />
          </AspectRatio>
        </Card>
      ),
    },
    {
      key: "title",
      header: "标题",
      renderCell: (row: AdminPostRow) => (
        <Link href={`/admin/posts/${row.id}`} color="primary" weight="medium">
          {row.title || `未命名 (#${row.id})`}
        </Link>
      ),
    },
    {
      key: "type",
      header: "类型",
      width: pixel(96),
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
      key: "updated_at",
      header: "更新时间",
      width: pixel(120),
      renderCell: (row: AdminPostRow) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {row.updated_at ? getDateString(new Date(row.updated_at)) : "-"}
        </Text>
      ),
    },
    {
      key: "actions",
      header: "操作",
      width: pixel(152),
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
            href={`/posts/${row.id}`}
            target="_blank"
            rel="noopener noreferrer"
          />
        </HStack>
      ),
    },
  ];

  return (
    <Table
      data={rows}
      columns={columns}
      idKey="id"
      density="balanced"
      dividers="rows"
      hasHover
      emptyState={
        <EmptyState
          isCompact
          title="没有匹配的文章"
          description="尝试调整搜索关键词，或点击右上角「创建文章」。"
        />
      }
    />
  );
}
