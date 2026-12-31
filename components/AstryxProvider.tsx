"use client";

import React, {
  createContext,
  forwardRef,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";
import NextLink from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { LinkProvider } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/VStack";
import { themes, defaultThemeSlug } from "@/astryx-themes";

export type ThemeMode = "light" | "dark";
type ThemeModePreference = "system" | ThemeMode;

const OS_DARK_SCHEME = "(prefers-color-scheme: dark)";
const STORAGE_KEY = "dors-theme-mode";

const ThemeModeContext = createContext<{
  themeMode: ThemeModePreference;
  toggleMode: () => void;
}>({
  themeMode: "system",
  toggleMode: () => {},
});

export function useThemeMode(): {
  mode: ThemeMode;
  themeMode: ThemeModePreference;
  osMode: ThemeMode;
  toggleMode: () => void;
} {
  const { themeMode, toggleMode } = useContext(ThemeModeContext);
  const osPrefersDark = useMediaQuery(OS_DARK_SCHEME);
  const osMode: ThemeMode = osPrefersDark ? "dark" : "light";
  return {
    mode: themeMode === "system" ? osMode : themeMode,
    themeMode,
    osMode,
    toggleMode,
  };
}

function applyHtmlColorScheme(resolved: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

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
  // Start in 'system' so SSR and first paint follow OS preference via
  // reset.css color-scheme: light dark + light-dark() tokens with zero flash.
  const [mode, setMode] = useState<ThemeModePreference>("system");
  const [isManual, setIsManual] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        setIsManual(true);
        applyHtmlColorScheme(saved);
        startTransition(() => setMode(saved));
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const mq = window.matchMedia(OS_DARK_SCHEME);
    const sync = () => {
      const resolved: ThemeMode = mq.matches ? "dark" : "light";
      applyHtmlColorScheme(resolved);
      startTransition(() => setMode(resolved));
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!isManual || mode === "system") return;
    applyHtmlColorScheme(mode);
  }, [isManual, mode]);

  const toggleMode = () => {
    const shown: ThemeMode =
      mode === "system"
        ? window.matchMedia(OS_DARK_SCHEME).matches
          ? "dark"
          : "light"
        : mode;
    const next: ThemeMode = shown === "dark" ? "light" : "dark";
    setIsManual(true);
    setMode(next);
    applyHtmlColorScheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <ThemeModeContext.Provider value={{ themeMode: mode, toggleMode }}>
      <Theme theme={themes[defaultThemeSlug]} mode={mode}>
        <LinkProvider component={NextLinkAdapter}>
          {children}
          <VStack id="dors-portal-root" />
        </LinkProvider>
      </Theme>
    </ThemeModeContext.Provider>
  );
}
