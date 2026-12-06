/**
 * Menu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { MenuBasic } from "@/demos/menu/basic";
import type { ComponentDoc } from "./registry.types";

export const MENU_DOC: ComponentDoc = {
  slug: "menu",
  name: "Menu",
  description: "由按钮触发的动作菜单，支持键盘漫游、禁用与破坏性动作。",
  category: "navigation",
  registryName: "menu",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Menu } from "@/components/ui/menu";`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "menu-basic",
      name: "基本用法",
      description: "动作、快捷键与破坏性命令。",
      file: "menu/basic.tsx",
      Demo: MenuBasic,
    },
  ],
  api: [
    { name: "items", type: "数组配置", defaultValue: "—", description: "高层动作或导航配置。" },
  ],
  accessibility: ["菜单项使用 menuitem 语义，方向键漫游。"],
};
