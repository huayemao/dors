import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { SITE_META } from "@/constants";
import { getFooterConfig, FooterConfig } from "@/lib/server/services/settings";
import { DorsBrandMark } from "./Nav/Logo";

export async function Footer({
  config: initialConfig,
}: {
  config?: FooterConfig;
} = {}) {
  const config = initialConfig || (await getFooterConfig());
  const { brandDescription, columns } = config;

  return (
    <Section variant="transparent" dividers={["top"]} paddingBlock={8} paddingInline={6}>
      <Center axis="horizontal">
        <VStack as="footer" width="100%" maxWidth={1160} gap={6}>
        <Grid columns={{ minWidth: 220, max: 4, repeat: "fill" }} gap={6}>
          <VStack gap={3} hAlign="start">
            <HStack gap={2} vAlign="center">
              <DorsBrandMark size={36} />
              <Heading level={4}>{SITE_META.name}</Heading>
            </HStack>
            <Text color="secondary" as="p">
              {brandDescription || SITE_META.introduction}
            </Text>
          </VStack>

          {columns.map((col, idx) => (
            <VStack key={col.id || col.title || idx} gap={3} hAlign="start">
              <Text type="label" weight="semibold">
                {col.title}
              </Text>
              <VStack gap={2} hAlign="start">
                {col.links?.map((link, lIdx) => {
                  const isExternal =
                    link.href?.startsWith("http://") ||
                    link.href?.startsWith("https://");
                  return (
                    <Link
                      key={link.id || link.href || lIdx}
                      href={link.href}
                      color="secondary"
                      isExternalLink={isExternal}
                    >
                      {link.title}
                    </Link>
                  );
                })}
              </VStack>
            </VStack>
          ))}
        </Grid>

        <Divider />

        <HStack gap={4} justify="between" vAlign="center" wrap="wrap">
          <StackItem>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <Text type="supporting" color="secondary">
                © 2022 - present {SITE_META.author.name}. All Rights Reserved.
              </Text>
              {SITE_META.ICP && (
                <Link
                  href="https://beian.miit.gov.cn/"
                  color="secondary"
                  type="supporting"
                  isExternalLink
                >
                  {SITE_META.ICP}
                </Link>
              )}
            </HStack>
          </StackItem>
          <Text type="supporting" color="secondary">
            由 <Link href="/about">{SITE_META.author.name}</Link> 悉心耕耘
          </Text>
        </HStack>
        </VStack>
      </Center>
    </Section>
  );
}
