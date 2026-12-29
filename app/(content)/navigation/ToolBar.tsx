"use client";

import { Pencil, RefreshCw } from "lucide-react";
import { HStack } from "@astryxdesign/core/HStack";
import { Button } from "@astryxdesign/core/Button";
import toast from "react-hot-toast";

function deleteCache() {
  navigator.serviceWorker.getRegistration().then((r) => {
    if (!r) {
      toast("当前无可用缓存");
      return;
    }
    const { waiting, active } = r;
    if (waiting) {
      waiting.postMessage({ type: "skip-waiting" });
      return;
    }
    active?.postMessage({
      type: "revalidate-page",
      path: "/navigation",
    });

    const handleMessage = (event: MessageEvent) => {
      const { type, path } = event.data || {};
      if (type === "revalidate-success" && path === "/navigation") {
        toast("缓存已清除！");
        navigator.serviceWorker.removeEventListener("message", handleMessage);
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);
  });
}

function ToolBar({ postId }: { postId: number | string }) {
  return (
    <HStack gap={2} vAlign="center">
      <Button
        size="sm"
        variant="secondary"
        label="清除缓存"
        icon={<RefreshCw className="size-3.5" />}
        onClick={deleteCache}
      />
      <Button
        size="sm"
        variant="secondary"
        label="编辑"
        icon={<Pencil className="size-3.5" />}
        href={`/notes/${postId}`}
      />
    </HStack>
  );
}

export default ToolBar;
