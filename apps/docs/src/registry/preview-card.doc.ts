/**
 * PreviewCard 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const PREVIEW_CARD_DOC: ComponentDoc = {
  slug: "preview-card",
  name: "PreviewCard",
  description:
    "悬停或聚焦触发器时展示的富内容预览浮层；打开状态支持受控（open + onOpenChange）与非受控（defaultOpen）。",
  category: "overlays",
  registryName: "preview-card",
  usage: `import { useState } from "react";
import { PreviewCard } from "@/components/ui/preview-card";

export function WorkspaceLink({ name, summary }: { name: string; summary: string }) {
  const [open, setOpen] = useState(false);
  return (
    <PreviewCard
      open={open}
      onOpenChange={setOpen}
      delay={300}
      trigger={<a href="/workspace">{name}</a>}
    >
      <p>{summary}</p>
    </PreviewCard>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "preview-card-basic",
      name: "基本用法",
      description: "链接触发的工作区摘要预览。",
      file: "preview-card/basic.tsx",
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
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "预览浮层内容。",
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
      name: "delay",
      type: "number",
      defaultValue: "200",
      description: "悬停打开前的延迟毫秒数。",
    },
    {
      name: "closeDelay",
      type: "number",
      defaultValue: "—",
      description: "指针移出后的关闭宽限毫秒数，便于移入浮层内部阅读。",
    },
    {
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      defaultValue: '"top"',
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
      defaultValue: "8",
      description: "与触发器的间距（px）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到浮层表面的类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "透传到浮层表面的内联样式。",
    },
    {
      name: "popupDataAttributes",
      type: "Record<string, string | undefined>",
      defaultValue: "—",
      description: "追加到浮层的 data 属性，供视觉变体包装保留公开标记。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开或关闭时触发。",
    },
  ],
  accessibility: [
    "悬停与键盘聚焦均可打开，Escape 关闭；适合补充预览，不承载必须完成的操作。",
    "触发器保持原生语义（链接或按钮），浮层内容不进入必经的 Tab 序列。",
  ],
};
