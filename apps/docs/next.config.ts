/**
 * 展示站的 Next.js 配置。全部页面在构建时静态生成。
 * 各框架详情页是独立静态路由 /components/<slug>/<framework>；旧的 ?framework= 查询地址永久重定向过去。
 */
import { resolve } from "node:path";
import type { NextConfig } from "next";

const WORKSPACE_ROOT = resolve(import.meta.dirname, "../..");

const config: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    root: WORKSPACE_ROOT,
  },
  experimental: {
    optimizePackageImports: [
      "@matt-ui/ui",
      "@matt-ui/ui/catalog",
      "@matt-ui/motion",
      "@matt-ui/screens",
      "@base-ui/react",
      "@phosphor-icons/react",
      "@lobehub/icons",
      "@lobehub/ui",
      "lucide-react",
    ],
  },
  redirects: async () => [
    {
      source: "/components/:slug",
      has: [
        { type: "query", key: "framework", value: "(?<framework>vue|svelte|solid|angular|web)" },
      ],
      destination: "/components/:slug/:framework",
      permanent: true,
    },
  ],
};

export default config;
