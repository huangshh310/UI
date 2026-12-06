/**
 * ContextMenu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ContextMenuBasic } from "@/demos/context-menu/basic";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_MENU_DOC: ComponentDoc = {
  slug: "context-menu",
  name: "ContextMenu",
  description: "由右键或长按区域触发的上下文动作菜单。",
  category: "navigation",
  registryName: "context-menu",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { ContextMenu } from "@/components/ui/context-menu";`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "context-menu-basic",
      name: "基本用法",
      description: "右键区域显示文件操作。",
      file: "context-menu/basic.tsx",
      Demo: ContextMenuBasic,
    },
  ],
  api: [
    { name: "items", type: "数组配置", defaultValue: "—", description: "高层动作或导航配置。" },
  ],
  accessibility: ["右键与长按均可打开，菜单项保留键盘导航。"],
};
