/**
 * Popover 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { PopoverBasic } from "@/demos/popover/basic";
import type { ComponentDoc } from "./registry.types";

export const POPOVER_DOC: ComponentDoc = {
  slug: "popover",
  name: "Popover",
  description: "锚定到触发元素的轻量弹层，用于展示补充信息或一小组操作。",
  category: "overlays",
  registryName: "popover",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Popover } from "@/components/ui/popover";

export function Demo() {
  return <Popover trigger={<button>详情</button>} label="详情">内容</Popover>;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "popover-basic",
      name: "基本用法",
      description: "展示锚定弹层、标题说明与富文本内容。",
      file: "popover/basic.tsx",
      Demo: PopoverBasic,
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
      name: "side / align",
      type: '"top" | "bottom" | "left" | "right" / "start" | "center" | "end"',
      defaultValue: "bottom / center",
      description: "相对触发器的位置。",
    },
    {
      name: "label / description",
      type: "string / ReactNode",
      defaultValue: "—",
      description: "弹层标题与辅助说明。",
    },
  ],
  accessibility: ["弹层使用 dialog 语义，标题提供可访问名称。", "Escape 关闭并把焦点还给触发器。"],
};
