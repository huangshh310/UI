/**
 * NavigationMenu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { NavigationMenuBasic } from "@/demos/navigation-menu/basic";
import type { ComponentDoc } from "./registry.types";

export const NAVIGATION_MENU_DOC: ComponentDoc = {
  slug: "navigation-menu",
  name: "NavigationMenu",
  description: "站点级导航，支持普通链接和悬停/点击展开的链接分组。",
  category: "navigation",
  registryName: "navigation-menu",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { NavigationMenu } from "@/components/ui/navigation-menu";`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "navigation-menu-basic",
      name: "基本用法",
      description: "普通链接与文档分组面板。",
      file: "navigation-menu/basic.tsx",
      Demo: NavigationMenuBasic,
    },
  ],
  api: [
    { name: "items", type: "数组配置", defaultValue: "—", description: "高层动作或导航配置。" },
  ],
  accessibility: ["使用 navigation 语义，面板内链接保持可聚焦。"],
};
