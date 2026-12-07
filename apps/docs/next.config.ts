/**
 * 展示站的 Next.js 配置。全部页面在构建时静态生成。
 */
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: [
      "@matt-ui/ui",
      "@matt-ui/ui/catalog",
      "@matt-ui/motion",
      "lucide-react",
    ],
  },
};

export default config;
