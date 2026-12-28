"use client";

import React, { forwardRef } from "react";
import NextLink from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { useColorMode } from "@glint-ui/react";

const NextLinkAdapter = forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>(function NextLinkAdapter({ href, children, ...rest }, ref) {
  if (
    !href ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#")
  ) {
    return (
      <a ref={ref} href={href} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <NextLink ref={ref} href={href} {...rest}>
      {children}
    </NextLink>
  );
});

export function AstryxProvider({ children }: { children: React.ReactNode }) {
  const { colorMode } = useColorMode();
  const pref = colorMode?.preference;
  const mode: "light" | "dark" | "system" =
    pref === "light" || pref === "dark" ? pref : "system";

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <LinkProvider component={NextLinkAdapter}>{children}</LinkProvider>
    </Theme>
  );
}
