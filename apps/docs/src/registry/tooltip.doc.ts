/**
 * Tooltip 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TOOLTIP_DOC: ComponentDoc = {
  slug: "tooltip",
  name: "Tooltip",
  description: "悬停或聚焦触发器时显示的简短上下文提示，打开状态支持受控与非受控。",
  category: "overlays",
  registryName: "tooltip",
  usage: `import { Tooltip } from "@/components/ui/tooltip";
import { useState } from "react";

export function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip
      open={open}
      onOpenChange={setOpen}
      trigger={<button type="button">保存</button>}
      content="保存文档"
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "tooltip-basic",
      name: "非受控与受控",
      description: "左侧提示随悬停与聚焦自动开合，右侧提示的打开状态由外部状态受控。",
      file: "tooltip/basic.tsx",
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
    { name: "open", type: "boolean", defaultValue: "—", description: "受控的打开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始打开状态。",
    },
    {
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      defaultValue: '"top"',
      description: "相对触发器的弹出方向。",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"center"',
      description: "沿弹出方向的对齐方式。",
    },
    {
      name: "sideOffset",
      type: "number",
      defaultValue: "6",
      description: "与触发器的间距（px）。",
    },
    { name: "delay", type: "number", defaultValue: "220", description: "悬停打开延迟（毫秒）。" },
    { name: "showArrow", type: "boolean", defaultValue: "true", description: "是否显示箭头。" },
    { name: "className", type: "string", defaultValue: "—", description: "弹层附加类名。" },
    {
      name: "arrowClassName",
      type: "string",
      defaultValue: "—",
      description: "箭头附加类名，供视觉变体包装使用。",
    },
    {
      name: "popupDataAttributes",
      type: "Record<string, string | undefined>",
      defaultValue: "—",
      description: "追加到弹层的 data 属性，供视觉变体包装使用。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开状态变化回调；受控模式下由使用者据此更新 open。",
    },
  ],
  accessibility: [
    "悬停与键盘聚焦均可打开，Esc 关闭；提示只补充说明，不承载必要操作。",
    "提示内容应为简短纯文本；需要交互的内容请改用 Popover。",
  ],
};
