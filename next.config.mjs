import withPlaiceholder from "@plaiceholder/next";
import { writeFileSync } from 'fs';
import path from "path";
// import webpack from 'next/dist/compiled/webpack/webpack-lib.js';
import crypto from 'crypto';

const __dirname = path.dirname(new URL(import.meta.url).pathname);

class RevisionPlugin {
  constructor(options = {}) {
    // 插件的选项可以在这里设置
    this.options = options;
  }

  apply(compiler) {
    // compiler是一个Webpack编译对象，它提供了许多钩子
    compiler.hooks.run.tapAsync('RevisionPlugin', (compilation, callback) => {
      // 在这里执行你的逻辑
      console.log('Webpack build has started!');
      const compilationHash = crypto.createHash('sha1').update(this.options.buildId).digest('hex');
      // 将哈希值写入到文件中
      writeFileSync('public/version.js', `const VERSION='${compilationHash}';`);
      // 确保调用回调函数，以继续构建过程
      callback();
    });
  }
}



/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  cacheMaxMemorySize: 100, // Limit Next.js server in-memory cache to 50MB
  // Ensure SEO audit tools, search crawlers, and AI bots always receive
  // complete non-streaming HTML instead of Suspense <div hidden id="S:0"> shells.
  htmlLimitedBots:
    /Mediapartners-Google|Googlebot|Slurp|DuckDuckBot|baiduspider|yandex|sogou|360Spider|YisouSpider|Bytespider|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Seobility|SeobilityBot|AhrefsBot|SemrushBot|Screaming Frog|MJ12bot|DotBot|GPTBot|ClaudeBot|PerplexityBot|curl|Wget/i,
  // Disable Turbopack and use webpack instead to maintain compatibility with custom webpack configuration
  turbopack: {
    // resolveAlias: {
    //   react: path.resolve(__dirname, "./node_modules/react"),
    //   "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
    // }
  },
  webpack(config, { buildId }) {
    config.resolve.fallback = { fs: false, child_process: false };
    config.plugins.push(new RevisionPlugin({ buildId }));
    return config;
  },

  pageExtensions:
    process.env.OUTPUT_MODE === "export" && !process.env.GITHUB_PAGE
      ? ["page.tsx", "placeholder.tsx"]
      : undefined,
  images: {
    unoptimized: process.env.OUTPUT_MODE === "export",
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      "huayemao.run",
      "pexels.com",
      "imghost.net",
      "svgshare.com",
      "images.adsttc.com",
      "fms.news.cn",
      "project-management.info",
      "runestone.academy",
    ].flatMap((e) => ([
      {
        protocol: "https",
        hostname: "**." + e,
        port: "",
      },
      {
        hostname: e,
      },
    ]))
  },
  serverExternalPackages: ["prisma", "shiki", 'vscode-oniguruma'],
  experimental: {
    proxyClientMaxBodySize: '20mb',
    optimizePackageImports: ['@astryxdesign/core'],
  },
  basePath:
    process.env.OUTPUT_MODE === "export" && process.env.GITHUB_PAGE
      ? "/dors"
      : "",
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/data-process",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
        ],
      },
      {
        source: "/(.*?).js",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/images/:path*",
          destination:
            "https://mvw-pro-ynhr.oss-cn-beijing.aliyuncs.com/:path*",
        },
      ],
      fallback: [
        // {
        //   source: '/v1/:path*',
        //   destination: 'http://house.huayemao.run:8099/v1/:path*',
        // },
        {
          source: "/qas/:path*",
          destination: "/qas",
        },
        {
          source: "/notes/:path*",
          destination: "/notes",
        },
        {
          source: "/quotes/:path*",
          destination: "/quotes",
        },
        {
          source: "/admin/posts/:id/settings",
          destination: "/admin/posts/:id/",
        },
        {
          source: "/admin/settings/:path*",
          destination: "/admin/settings",
        },
      ],
    };
  },
  async redirects() {
    return [
      {
        source: "/video-splitter/:path*",
        destination: "https://split-v.utities.online",
        permanent: true,
      },
    ];
  },

};

export default withPlaiceholder(nextConfig);
