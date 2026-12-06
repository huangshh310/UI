/**
 * Collapsible 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { CollapsibleBasic } from "@/demos/collapsible/basic";
import type { ComponentDoc } from "./registry.types";

export const COLLAPSIBLE_DOC: ComponentDoc = {
  slug: "collapsible",
  name: "Collapsible",
  description: "单个可展开内容区域，用于高级设置、FAQ 与渐进披露。",
  category: "navigation",
  registryName: "collapsible",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "lucide-react"],
  usage: `import { Collapsible } from "@/components/ui/collapsible";

export function Demo() {
  return <Collapsible trigger="高级选项">内容</Collapsible>;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "collapsible-basic",
      name: "基本用法",
      description: "点击触发器展开或收起补充内容。",
      file: "collapsible/basic.tsx",
      Demo: CollapsibleBasic,
    },
  ],
  api: [
    { name: "trigger", type: "ReactNode", defaultValue: "—", description: "触发器内容。" },
    {
      name: "open / defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "受控或初始展开状态。",
    },
  ],
  accessibility: ["触发器使用原生按钮语义，面板状态由底层无障碍原语同步。"],
};
