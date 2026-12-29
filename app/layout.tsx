import "@/styles/layers.css";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@/astryx-themes";
import "@/styles/globals.css";
import { SITE_META } from "@/constants";
import { ShurikenUIProvider } from "@glint-ui/react";
import { Metadata, Viewport } from "next";
import Script from "next/script";
import { AppTip } from "./AppTip";
import { AppToaster } from "@/components/Base/AppToaster";
import { AstryxProvider } from "@/components/AstryxProvider";

import type { JSX } from "react";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover', // 你要的 viewport-fit=cover
}

export const metadata: Metadata = {
  title: {
    default: SITE_META.name,
    template: '%s | ' + SITE_META.name,
  },
  description: SITE_META.description + SITE_META.introduction,
  abstract: SITE_META.description + SITE_META.introduction,
  authors: SITE_META.author,
  icons: {
    icon: [{ sizes: "any", url: "/img/favicon.svg", type: "image/svg+xml" }],
    apple: "/img/favicon.svg",
  },
  openGraph: {
    description: SITE_META.description + SITE_META.introduction,
    images: SITE_META.url + "/img/huayemao.png",
  },
};

export default async function RootLayout({
  children,
  params,
  modal,
}: {
  children: JSX.Element;
  params: any;
  modal: React.ReactNode;
}) {
  return (
    <ShurikenUIProvider>
      <html lang="zh-CN" suppressHydrationWarning>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var m=localStorage.getItem('dors-theme-mode');var d=m==='dark'||(m!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`,
            }}
          />
          <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
          <style>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/satouriko/LxgwWenKai_Webfonts@v1.101/dist/LXGWWenKai-Regular.css" />
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/satouriko/LxgwWenKai_Webfonts@v1.101/dist/LXGWWenKai-Bold.css" />

            {`
              :root {
                --font-LXGW-WenKai: LXGWWenKai, sans-serif;
              }
            `}
          </style>
          <meta
            name="msvalidate.01"
            content="367ED36ACEB18DEFBDC5FD0CE17B995B"
          />
          <meta name="msvalidate.01" content="367ED36ACEB18DEFBDC5FD0CE17B995B" />
          {/* <style>
          {` 
          @page {
            margin:0;
            margin-top: .6cm;
            margin-bottom: .6cm;
          }

          @page:first {
            size:800px 600px;
            margin-top:0;
          }
  `}
        </style> */}
          <Script
            id="tencentShare"
            src="https://qzonestyle.gtimg.cn/qzone/qzact/common/share/share.js"
          ></Script>
          <Script defer src="https://mserver.white-noise.online:5443/script.js" data-website-id="aaca54ff-4fdb-4797-b920-fe744890ce1b"></Script>
        </head>
        <body className="min-h-screen flex flex-col w-full overflow-x-hidden">
          <AstryxProvider>
            {children}
            <AppToaster />
            <AppTip></AppTip>
            {modal}
          </AstryxProvider>
        </body>
      </html>
    </ShurikenUIProvider>
  );
}
