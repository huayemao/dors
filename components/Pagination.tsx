"use client";

import { memo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Pagination as AstryxPagination } from "@astryxdesign/core/Pagination";
import { POSTS_COUNT_PER_PAGE } from "@/constants";

export default memo(Pagination);

// eslint-disable-next-line react/display-name
function Pagination({ pageCount }: { pageCount: number }) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const pageNumRaw = params?.["page"] || searchParams?.get("page") || "1";
  const pageNum = Math.max(1, Number(pageNumRaw as string) || 1);
  const totalPages = Math.max(1, Number(pageCount) || 1);

  const buildPageHref = (page: number) => {
    const next = new URLSearchParams(searchParams?.toString() || "");
    next.set("page", String(page));
    return `?${next.toString()}`;
  };

  return (
    <AstryxPagination
      page={pageNum}
      totalPages={totalPages}
      totalItems={totalPages * POSTS_COUNT_PER_PAGE}
      pageSize={POSTS_COUNT_PER_PAGE}
      variant="pages"
      getPageHref={buildPageHref}
      onChange={(page) => {
        router.push(buildPageHref(page));
      }}
    />
  );
}
