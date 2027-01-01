"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Wrench } from "lucide-react";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";

type ToolInfo = {
  id: number;
  title?: string | null;
  slug?: string | null;
  excerpt?: string | null;
  posts_category_links?: Array<{ categories?: { name?: string | null } | null }>;
};

type Props = {
  id?: number | string;
  slug?: string;
  title?: string;
  description?: string;
  embed?: boolean;
  height?: number | string;
};

export function ToolCard({
  id,
  slug,
  title: propTitle,
  description: propDesc,
  embed = false,
  height = 460,
}: Props) {
  const [tool, setTool] = useState<ToolInfo | null>(null);
  const [open, setOpen] = useState(embed);

  const key = slug || (id !== undefined ? String(id) : "");

  useEffect(() => {
    if (!key) return;
    let active = true;
    fetch("/api/getPost", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slug ? { slug } : { id: Number(id) }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setTool(data.data || data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id, slug, key]);

  const href = key ? `/tools/${key}` : "/tools";
  const displayTitle =
    propTitle || tool?.title || (key ? `小工具 #${key}` : "在线小工具");
  const displayDesc = propDesc || tool?.excerpt || "";
  const category = tool?.posts_category_links?.[0]?.categories?.name;

  return (
    <Card padding={0} className="not-prose my-6 w-full overflow-hidden shadow-sm">
      <VStack gap={0} width="100%">
        <HStack
          justify="between"
          vAlign="center"
          wrap="wrap"
          gap={4}
          padding={4}
          width="100%"
        >
          <HStack gap={3} vAlign="start" className="min-w-0 flex-1">
            <Card
              variant="muted"
              padding={2}
              className="shrink-0 flex items-center justify-center"
            >
              <Wrench className="size-4 text-[var(--color-text-primary)]" />
            </Card>
            <VStack gap={1} className="min-w-0 flex-1">
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Text type="body" weight="semibold" maxLines={1}>
                  {displayTitle}
                </Text>
                {category && <Badge variant="neutral" label={category} />}
              </HStack>
              {displayDesc && (
                <Text
                  type="supporting"
                  color="secondary"
                  display="block"
                  maxLines={2}
                >
                  {displayDesc}
                </Text>
              )}
            </VStack>
          </HStack>

          <HStack gap={2} vAlign="center" className="shrink-0">
            {key && (
              <Button
                size="sm"
                variant="secondary"
                label={open ? "收起预览" : "展开使用"}
                icon={
                  open ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )
                }
                onClick={() => setOpen((v) => !v)}
              />
            )}
            <Button
              size="sm"
              variant="primary"
              label="打开工具"
              href={href}
              endContent={<ExternalLink className="size-3.5" />}
            />
          </HStack>
        </HStack>

        {open && key && (
          <>
            <Divider />
            <iframe
              title={displayTitle}
              src={href}
              className="w-full border-0 bg-[var(--color-background-surface)] block"
              style={{ height }}
            />
          </>
        )}
      </VStack>
    </Card>
  );
}
