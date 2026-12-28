import React from "react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Icon } from "@astryxdesign/core/Icon";
import { CoverImage } from "./CoverImage";

function stripMarkdownText(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function ActivityCard({
  href,
  title,
  description,
  actionName = "打开",
  secondaryButtonText = "详情",
  secondaryButtonHref,
  imgUrl,
}: {
  href: string;
  title: string;
  description: string;
  actionName?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  imgUrl?: string;
}) {
  const hasImage = Boolean(imgUrl && imgUrl.trim().length > 0);
  const plainDesc = stripMarkdownText(description);

  return (
    <Card padding={0}>
      <VStack gap={0} height="100%" justify="between">
        <VStack gap={0}>
          {hasImage && (
            <Card padding={0} width="100%" variant="transparent">
              <AspectRatio ratio={16 / 9} fit="cover">
                <CoverImage
                  src={imgUrl}
                  alt={title}
                  width={480}
                  height={270}
                />
              </AspectRatio>
            </Card>
          )}

          <VStack gap={1.5} padding={4} hAlign="start">
            <Heading level={4} maxLines={1}>
              {title}
            </Heading>
            {plainDesc && (
              <Text type="supporting" color="secondary" maxLines={2} as="p">
                {plainDesc}
              </Text>
            )}
          </VStack>
        </VStack>

        <HStack
          gap={2}
          justify="end"
          vAlign="center"
          wrap="wrap"
          paddingInline={4}
          paddingBlockEnd={4}
        >
          {secondaryButtonHref && (
            <Button
              label={secondaryButtonText}
              variant="ghost"
              size="sm"
              href={secondaryButtonHref}
            />
          )}
          <Button
            label={actionName || "打开"}
            variant="secondary"
            size="sm"
            href={href}
            endContent={<Icon icon="chevronRight" size="xsm" />}
          />
        </HStack>
      </VStack>
    </Card>
  );
}
