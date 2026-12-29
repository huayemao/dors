import { Center } from "@astryxdesign/core/Center";
import { Spinner } from "@astryxdesign/core/Spinner";

export default function Loading({ className }: { className?: string }) {
  void className;

  return (
    <Center axis="both" width="100%" minHeight="65vh" padding={6}>
      <Spinner size="xl" shade="subtle" label="加载中…" aria-label="页面加载中" />
    </Center>
  );
}
