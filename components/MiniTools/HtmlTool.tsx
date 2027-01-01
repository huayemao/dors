"use client";

import { useState } from "react";
import { Maximize2, Minimize2, RotateCw, Sparkles } from "lucide-react";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";

type Props = {
  html: string;
  height?: number | string;
  title?: string;
  className?: string;
};

export function HtmlTool({
  html,
  height = 420,
  title = "交互式小工具",
  className,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <Card
      padding={0}
      className={`not-prose my-6 w-full overflow-hidden shadow-sm ${className || ""}`}
    >
      <VStack gap={0} width="100%">
        <HStack
          justify="between"
          vAlign="center"
          gap={2}
          paddingInline={4}
          paddingBlock={2}
          width="100%"
          className="bg-[var(--color-background-muted)]"
        >
          <HStack gap={2} vAlign="center" className="min-w-0 flex-1">
            <Sparkles className="size-3.5 shrink-0 text-[var(--color-text-secondary)]" />
            <Text
              type="supporting"
              weight="semibold"
              maxLines={1}
              className="truncate"
            >
              {title}
            </Text>
            <Badge variant="neutral" label="交互运行" />
          </HStack>

          <HStack gap={1} vAlign="center" className="shrink-0">
            <IconButton
              size="sm"
              variant="ghost"
              label="重置工具"
              tooltip="重新加载"
              icon={<RotateCw className="size-3.5" />}
              onClick={() => setReloadKey((k) => k + 1)}
            />
            <Button
              size="sm"
              variant="ghost"
              label={expanded ? "还原高度" : "放大工作区"}
              icon={
                expanded ? (
                  <Minimize2 className="size-3.5" />
                ) : (
                  <Maximize2 className="size-3.5" />
                )
              }
              onClick={() => setExpanded((v) => !v)}
            />
          </HStack>
        </HStack>

        <Divider />

        <iframe
          key={reloadKey}
          title={title}
          srcDoc={html}
          sandbox="allow-scripts allow-forms allow-downloads allow-modals"
          className="w-full border-0 bg-white block"
          style={{ height: expanded ? "76vh" : height }}
        />
      </VStack>
    </Card>
  );
}
