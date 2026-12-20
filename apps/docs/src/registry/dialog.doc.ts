/**
 * Dialog 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const DIALOG_DOC: ComponentDoc = {
  slug: "dialog",
  name: "Dialog",
  description:
    "标准模态对话框。用于放置需要集中注意力处理的内容、表单或设置；支持受控与非受控打开状态，关闭按钮文案可经 labels 覆盖。",
  category: "overlays",
  registryName: "dialog",
  usage: `import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";

export function RenameDialog({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<button>重命名</button>}
      title="重命名项目"
      description="修改后立即生效。"
      labels={{ close: "取消" }}
      footer={
        <button onClick={() => onConfirm().then(() => setOpen(false))}>确认</button>
      }
    >
      内容
    </Dialog>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "dialog-basic",
      name: "基本用法",
      description: "展示触发器、标题说明、正文、底部操作栏与关闭行为。",
      file: "dialog/basic.tsx",
    },
    {
      slug: "dialog-controlled",
      name: "受控打开",
      description:
        "open 与 onOpenChange 由外部状态驱动，确认按钮的业务逻辑由使用者实现；labels 覆盖关闭按钮名称。",
      file: "dialog/controlled.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "open", type: "boolean", defaultValue: "—", description: "受控打开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始打开状态。",
    },
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "直接作为触发器渲染的元素。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "—",
      description: "对话框标题，作为可访问名称。",
    },
    { name: "description", type: "string", defaultValue: "—", description: "标题下方的辅助说明。" },
    { name: "icon", type: "ReactNode", defaultValue: "—", description: "标题左侧徽章图标。" },
    {
      name: "tone",
      type: '"default" | "signal" | "destructive"',
      defaultValue: '"default"',
      description: "视觉语义色调。",
    },
    {
      name: "backdrop",
      type: '"blur" | "dim" | "transparent"',
      defaultValue: '"blur"',
      description: "背景遮罩风格。",
    },
    {
      name: "align",
      type: '"center" | "top"',
      defaultValue: '"center"',
      description: "垂直对齐位置。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg" | "xl"',
      defaultValue: '"md"',
      description: "宽度预设。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "主体内容，超出时内部滚动。",
    },
    { name: "footer", type: "ReactNode", defaultValue: "—", description: "底部操作栏内容。" },
    {
      name: "showCloseButton",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示右上角关闭按钮。",
    },
    {
      name: "labels",
      type: "Partial<DialogLabels>",
      defaultValue: '{ close: "关闭弹窗" }',
      description: "覆盖组件内部文案（关闭按钮的无障碍名称）。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "弹窗面板类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "弹窗面板内联样式。" },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开状态变化时触发（触发器、关闭按钮、Escape、点击遮罩）。",
    },
  ],
  accessibility: [
    "打开后焦点进入对话框，Escape 可关闭，关闭后焦点回到触发器。",
    "标题通过 dialog 语义成为可访问名称，说明文字关联为 aria-describedby。",
    "关闭按钮的无障碍名称可经 labels.close 本地化。",
  ],
};
