import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Divider } from "@astryxdesign/core/Divider";

import { Categories } from "@/components/Categories";
import { Tags } from "@/components/Tags";

export function CatsAndTags({
  tags,
  simple = false,
}: {
  tags?: {
    id: number;
    tags_posts_links: { posts: { id: number; title: string | null } | null }[];
    name: string | null;
  }[];
  simple?: boolean;
}) {
  void tags;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
      <div className="lg:col-span-4 w-full">
        <Categories />
      </div>
      <div className="lg:col-span-8 w-full">
        <Card padding={5} className="w-full">
          <VStack gap={4} width="100%">
            <Heading level={2}>{simple ? "精选标签" : "全部标签"}</Heading>
            <Divider />
            <Tags simple={simple} />
          </VStack>
        </Card>
      </div>
    </div>
  );
}
