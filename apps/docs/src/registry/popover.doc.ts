/**
 * Popover 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const POPOVER_DOC: ComponentDoc = {
  slug: "popover",
  name: "Popover",
  description:
    "锚定到触发元素的轻量弹层，用于展示补充信息或一小组操作；打开状态支持受控（open + onOpenChange）与非受控（defaultOpen）。",
  category: "overlays",
  registryName: "popover",
  usage: `import { useState } from "react";
import { Popover } from "@/components/ui/popover";

export function DeployDetails() {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger={<button type="button">部署详情</button>}
      label="部署详情"
      description="最近一次部署由 main 分支触发。"
    >
      <button type="button" onClick={() => setOpen(false)}>
        知道了
      </button>
    </Popover>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "popover-basic",
      name: "基本用法",
      description: "展示锚定弹层、标题说明与富文本内容。",
      file: "popover/basic.tsx",
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "直接作为触发器渲染的元素；受控模式下可省略。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "弹层标题，提供时作为可访问名称。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题下方的辅助说明。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "弹层内容。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的打开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始打开状态。",
    },
    {
      name: "side",
      type: '"top" | "bottom" | "left" | "right"',
      defaultValue: '"bottom"',
      description: "相对触发器的方向。",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"center"',
      description: "沿触发器边的对齐方式。",
    },
    {
      name: "sideOffset",
      type: "number",
      defaultValue: "6",
      description: "与触发器的间距（px）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到弹层表面的类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "透传到弹层表面的内联样式。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开或关闭时触发（点击触发器、Escape、外部点击）。",
    },
  ],
  accessibility: [
    "弹层使用 dialog 语义，label 作为标题提供可访问名称，description 作为可访问描述。",
    "Escape 或点击外部关闭并把焦点还给触发器；受控模式下由 onOpenChange 通知使用者更新 open。",
  ],
};
