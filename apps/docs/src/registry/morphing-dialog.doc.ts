import type { ComponentDoc } from "./registry.types";

export const MORPHING_DIALOG_DOC: ComponentDoc = {
  slug: "morphing-dialog",
  name: "Morphing Dialog",
  description:
    "共享布局过渡的磨砂卡片形变对话框，结合完整焦点陷阱与弹簧物理动画，支持语义标签、徽章图标与三档宽度；展开状态支持 open / defaultOpen / onOpenChange 受控与非受控。",
  category: "overlays",
  registryName: "morphing-dialog",
  usage: `import { useState } from "react";
import { MorphingDialog } from "@/components/ui/morphing-dialog";

export function NodeCard({ node }: { node: { name: string; region: string } }) {
  const [open, setOpen] = useState(false);

  return (
    <MorphingDialog
      open={open}
      onOpenChange={setOpen}
      title={node.name}
      subtitle={node.region}
      tag="运行中"
      tagTone="success"
      labels={{ close: "关闭详情" }}
      footer={<button onClick={() => setOpen(false)}>完成</button>}
    >
      详情内容
    </MorphingDialog>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "卡片展开形变",
      description: "点击摘要卡片无缝展开为磨砂详情弹窗，系统开启减弱动效时自动平滑回退。",
      file: "morphing-dialog/basic.tsx",
    },
    {
      slug: "release",
      name: "更新日志形变详情卡",
      description: '点击紧凑摘要卡片平滑形变为宽幅（size="lg"）发版说明与升级操作弹层。',
      file: "morphing-dialog/release.tsx",
      directory: false,
    },
    {
      slug: "gallery",
      name: "多卡网格独立形变",
      description: "每张卡片拥有独立 layoutId 与语义色调标签，可分别平滑展开查看明细。",
      file: "morphing-dialog/gallery.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "必填",
      description: "卡片与弹窗共享的标题，同时作为弹窗的可访问名称。",
    },
    {
      name: "subtitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "卡片与弹窗共享的副标题，在弹窗内作为描述。",
    },
    { name: "tag", type: "ReactNode", defaultValue: "—", description: "顶部状态胶囊标签。" },
    {
      name: "tagTone",
      type: '"neutral" | "signal" | "success" | "warning"',
      defaultValue: '"neutral"',
      description: "顶部标签的语义色调。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "—",
      description: "卡片与弹窗头部的徽章图标。",
    },
    {
      name: "meta",
      type: "ReactNode",
      defaultValue: "—",
      description: "触发卡片底部的摘要元信息。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "展开后弹窗的最大宽度预设。",
    },
    { name: "children", type: "ReactNode", defaultValue: "—", description: "展开后的详细正文。" },
    { name: "footer", type: "ReactNode", defaultValue: "—", description: "展开后底部操作区。" },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控的展开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始展开状态。",
    },
    {
      name: "labels",
      type: "Partial<MorphingDialogLabels>",
      defaultValue: '{ close: "关闭弹窗" }',
      description: "覆盖组件内部文案（关闭按钮的无障碍名称）。",
    },
    {
      name: "triggerClassName",
      type: "string",
      defaultValue: "—",
      description: "触发卡片的自定义类名。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "弹窗面板的自定义类名。" },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "弹窗面板的内联样式。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开或关闭（触发卡片、关闭按钮、Escape、点击遮罩）时触发。",
    },
  ],
  accessibility: [
    "严格遵守 prefers-reduced-motion 减弱动态偏好，内置焦点陷阱、背景锁定与 Escape 关闭。",
    "弹窗以 title 作为可访问名称、subtitle 作为描述；关闭按钮的无障碍名称可经 labels.close 覆盖。",
  ],
};
