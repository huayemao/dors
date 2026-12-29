import { forwardRef, Ref } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { VStack } from "@astryxdesign/core/VStack";

import c from "@/styles/prose.module.css";
import LightBox from "./LightBox";
import ParsedMdx from "./parsedMdx";
import { cn } from "@/lib/utils";
import { ClientOnly } from "../ClientOnly";
import { components } from "@/lib/mdx/useComponents";

const Prose = forwardRef(function P(
  {
    content: MDXContent,
    preview = false,
    className,
    onLoadingChange,
  }: {
    content: any;
    preview?: boolean;
    className?: string;
    onLoadingChange?: (loading: boolean) => void;
  },
  ref: Ref<HTMLElement>
) {
  const Container = (props: any) => (
    <Card
      key={props.id}
      padding={4}
      className={cn("my-4 max-w-lg md:max-w-sm break-inside-avoid", {
        "mt-0": props.i === "0",
      })}
    >
      <VStack gap={2}>
        <Heading level={3}>{props.tags}</Heading>
        {props.children}
      </VStack>
    </Card>
  );

  return (
    <>
      {typeof MDXContent == "string" ? (
        <ClientOnly>
          <ParsedMdx
            className={className}
            preview={preview}
            content={MDXContent}
            onLoadingChange={onLoadingChange}
          />
        </ClientOnly>
      ) : (
        <>
          <article
            ref={ref}
            className={cn(
              c.content,
              "prose max-w-none dark:prose-invert overflow-hidden",
              className
            )}
          >
            <MDXContent components={{ ...components, Container }} />
          </article>
          <LightBox />
        </>
      )}
    </>
  );
});

export default Prose;
