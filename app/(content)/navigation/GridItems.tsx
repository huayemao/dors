"use client";

import Prose from "@/components/Base/Prose";

export default function GridItems({ content }: { content: string }) {
  return (
    <Prose
      className="w-full max-w-none columns-1 md:columns-2 xl:columns-3 gap-6 [&>*]:break-inside-avoid [&>*]:mb-6 prose-h3:mt-0 prose-h3:mb-2"
      content={content}
    />
  );
}
