/**
 * Drawer 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { DrawerBasic } from "@/demos/drawer/basic";
import type { ComponentDoc } from "./registry.types";

export const DRAWER_DOC: ComponentDoc = {
  slug: "drawer",
  name: "Drawer",
  description: "从屏幕底部升起的模态抽屉，适合移动端设置、筛选与详情操作。",
  category: "overlays",
  registryName: "drawer",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "lucide-react"],
  usage: `import { Drawer } from "@/components/ui/drawer";`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "drawer-basic",
      name: "基本用法",
      description: "带标题、说明、内容与底部操作的抽屉。",
      file: "drawer/basic.tsx",
      Demo: DrawerBasic,
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "打开抽屉的触发元素。",
    },
    { name: "title", type: "string", defaultValue: "—", description: "抽屉标题。" },
  ],
  accessibility: ["模态打开时锁定外部交互；关闭按钮具有明确可访问名称。"],
};
