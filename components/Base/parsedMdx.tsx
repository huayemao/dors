"use client";

import React, {
  isValidElement,
  ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { MDXContent } from "mdx/types";
import { useMediaQuery } from "@uidotdev/usehooks";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";

import { parseMDXClient } from "@/lib/mdx/parseMDXClient";
import c from "@/styles/prose.module.css";
import { cn } from "@/lib/utils";
import withClientOnly from "@/lib/client/utils/withClientOnly";
import LightBox from "./LightBox";
import Gallery from "../Gallery";
import { filterEmptyLines } from "@/lib/mdx/filterEmptyLines";

const parsedMdx = withClientOnly(Content);

export default parsedMdx;

function Content({
  content,
  preview = false,
  className,
  onLoadingChange,
}: {
  content: string;
  preview?: boolean;
  className?: string;
  onLoadingChange?: (loading: boolean) => void;
}) {
  const [result, setRes] = useState<MDXContent>();
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLElement>(null);
  const isMobile = useMediaQuery("only screen and (max-width : 768px)");

  useEffect(() => {
    onLoadingChange?.(true);
    parseMDXClient(content)
      .then((res) => {
        setRes(res);
      })
      .finally(() => {
        setLoading(false);
        onLoadingChange?.(false);
      });
  }, [content, onLoadingChange]);

  return (
    <>
      <article
        ref={ref}
        className={cn(
          c.content,
          "prose max-w-none dark:prose-invert overflow-hidden",
          className,
          { hidden: loading }
        )}
      >
        {typeof result == "function"
          ? React.Children.toArray(result({}).props.children[0]).slice(
              0,
              preview ? 12 : undefined
            )
          : isValidElement(result) && preview
            ? extractPreview(result)
            : result}
      </article>
      {loading && (
        <VStack gap={2} paddingBlock={4} width="100%">
          <Skeleton height={16} width="100%" index={0} />
          <Skeleton height={16} width="78%" index={1} />
          <Skeleton height={16} width="92%" index={2} />
        </VStack>
      )}
      {!preview && <LightBox gallery={ref.current!} />}
    </>
  );

  function extractPreview(el: ReactElement<any>): React.ReactNode {
    if (el.type.toString() == React.Fragment.toString()) {
      const children = React.Children.toArray(el.props.children);
      return children.slice(0, 12);
    }

    const isGallery = el.type.toString() == Gallery.toString();
    if (isGallery) {
      const { children: galleryChildren } = el.props;
      const p = React.Children.toArray(galleryChildren)[0] as ReactElement<any>;
      const items = React.Children.toArray(p.props.children);
      const changedChildren = filterEmptyLines(items);
      const threshold = isMobile ? 4 : 9;
      const id = "g" + Date.now().toString();

      return (
        <>
          <Gallery
            id={id}
            preview={true}
            className="grid grid-cols-2 md:grid-cols-3"
          >
            {changedChildren.map((e: ReactElement<any>, i) => ({
              ...e,
              props: {
                ...e.props,
                preview: true,
                className: cn({ hidden: i >= threshold }),
              },
            }))}
          </Gallery>
          <LightBox gallery={"#" + id} />
        </>
      );
    }
    return el;
  }
}
