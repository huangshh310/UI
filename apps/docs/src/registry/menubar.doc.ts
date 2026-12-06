/**
 * Menubar 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { MenubarBasic } from "@/demos/menubar/basic";
import type { ComponentDoc } from "./registry.types";

export const MENUBAR_DOC: ComponentDoc = {
  slug: "menubar",
  name: "Menubar",
  description: "横向组织多个动作菜单的应用菜单条。",
  category: "navigation",
  registryName: "menubar",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Menubar } from "@/components/ui/menubar";`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "menubar-basic",
      name: "基本用法",
      description: "文件与编辑两组命令。",
      file: "menubar/basic.tsx",
      Demo: MenubarBasic,
    },
  ],
  api: [
    { name: "items", type: "数组配置", defaultValue: "—", description: "高层动作或导航配置。" },
  ],
  accessibility: ["菜单条使用 menubar 语义，顶层命令可键盘导航。"],
};
