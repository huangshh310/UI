/**
 * 根布局：系统字体、主题、页头与页脚。
 *
 * 主题跟随系统。<head> 中的内联脚本在首次绘制前确定主题（用户选择过则以选择为准），
 * 它会改写 <html> 的 data-theme，所以这里需要 suppressHydrationWarning。
 */
import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { BackToTop } from "@/site/back-to-top";
import { SITE_NAME, THEME_INIT_SCRIPT } from "@/site/constants";
import { HydrationMarker } from "@/site/hydration-marker";
import { SiteFooter } from "@/site/site-footer";
import { SiteHeader } from "@/site/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} · 开源跨框架 UI 组件库`, template: `%s · ${SITE_NAME}` },
  description:
    "开源跨框架 UI 组件库：涵盖基础控件、物理动效与 AI 交互，React 支持 CLI 源码直装，Vue、Svelte、Solid 与 Angular 共享零依赖 Web Components 内核。",
  icons: {
    icon: [
      { url: "/icons/light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: "/icons/dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
      {
        url: "/icons/light-32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icons/dark-32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
      { url: "/icons/solid.ico", sizes: "any" },
    ],
    apple: [{ url: "/icons/solid-180.png", sizes: "180x180", type: "image/png" }],
  },
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="zh-CN" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
    <head>
      <Script id="matt-ui-theme-init" strategy="beforeInteractive">
        {THEME_INIT_SCRIPT}
      </Script>
    </head>
    <body className="flex min-h-dvh flex-col bg-(--site-canvas) font-sans text-foreground antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--ui-z-tooltip) focus:rounded-md focus:bg-signal focus:px-3 focus:py-2 focus:text-sm focus:text-signal-foreground"
      >
        跳到主要内容
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <BackToTop />
      <HydrationMarker />
    </body>
  </html>
);

export default RootLayout;
