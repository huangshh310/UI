/**
 * Tooltip 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { TooltipBasic } from "@/demos/tooltip/basic";
import type { ComponentDoc } from "./registry.types";

export const TOOLTIP_DOC: ComponentDoc = {
  slug: "tooltip",
  name: "Tooltip",
  description: "悬停或聚焦触发器时显示的简短上下文提示。",
  category: "overlays",
  registryName: "tooltip",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Tooltip } from "@/components/ui/tooltip";

export function Demo() {
  return <Tooltip trigger={<button>保存</button>} content="保存文档" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "tooltip-basic",
      name: "基本用法",
      description: "为按钮补充简短说明。",
      file: "tooltip/basic.tsx",
      Demo: TooltipBasic,
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "直接作为触发器渲染的元素。",
    },
    {
      name: "content",
      type: "ReactNode",
      defaultValue: "—",
      description: "提示内容，应保持简短。",
    },
  ],
  accessibility: ["悬停与键盘聚焦均可打开；提示只补充说明，不承载必要操作。"],
};
