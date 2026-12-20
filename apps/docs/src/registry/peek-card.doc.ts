import type { ComponentDoc } from "./registry.types";

export const PEEK_CARD_DOC: ComponentDoc = {
  slug: "peek-card",
  name: "Peek Card",
  description:
    "悬停或聚焦链接时浮现的磨砂富内容预览卡片，内置身份卡、等宽指标、语义状态点与多档宽度。",
  category: "overlays",
  registryName: "peek-card",
  usage: `import { useState } from "react";
import { PeekCard } from "@/components/ui/peek-card";

export function OrderPeek() {
  const [open, setOpen] = useState(false);
  return (
    <PeekCard
      href="/orders/089"
      labels={{ trigger: "ORD-089" }}
      open={open}
      onOpenChange={setOpen}
      title="ORD-089"
      badge="PAID"
      value="¥1,290.00"
      status="已结算"
      statusTone="success"
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "交易摘要预览",
      description: "包含顶部金额、徽章、内嵌身份信息卡、等宽键值指标与语义状态点。",
      file: "peek-card/basic.tsx",
    },
    {
      slug: "release",
      name: "版本发布元信息预览",
      description: "在正文段落中悬停版本号，快速预览构建指标、通过状态与运行环境。",
      file: "peek-card/release.tsx",
      directory: false,
    },
    {
      slug: "profile",
      name: "协作成员名片预览",
      description: '在正文提及 @成员 时弹出紧凑规格（size="sm"）身份与近期活跃摘要。',
      file: "peek-card/profile.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "自定义触发元素；省略时渲染默认链接或按钮。",
    },
    {
      name: "href",
      type: "string",
      defaultValue: "—",
      description: "默认触发链接地址；省略时默认触发器渲染为按钮。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "必填",
      description: "卡片主标题。",
    },
    {
      name: "subtitle",
      type: "string",
      defaultValue: "—",
      description: "卡片副标题。",
    },
    {
      name: "badge",
      type: "string",
      defaultValue: "—",
      description: "标题旁徽章。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "右上角等宽数值或状态摘要。",
    },
    {
      name: "identity",
      type: "PeekCardIdentity",
      defaultValue: "—",
      description: "内嵌身份区块（支持头像 src 或首字母回退）。",
    },
    {
      name: "metrics",
      type: "PeekCardMetric[]",
      defaultValue: "—",
      description: "键值对等宽指标列表。",
    },
    {
      name: "footerLeft",
      type: "string",
      defaultValue: "—",
      description: "底部左侧辅助信息。",
    },
    {
      name: "status",
      type: "string",
      defaultValue: "—",
      description: "底部右侧状态文案。",
    },
    {
      name: "statusTone",
      type: '"signal" | "success" | "warning" | "destructive" | "muted"',
      defaultValue: '"signal"',
      description: "底部状态指示点色调。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "预览卡片宽度规格。",
    },
    {
      name: "side",
      type: '"top" | "bottom" | "left" | "right"',
      defaultValue: '"top"',
      description: "弹出方向。",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"center"',
      description: "对齐方式。",
    },
    {
      name: "delay",
      type: "number",
      defaultValue: "200",
      description: "悬停打开前的延迟毫秒数。",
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
      name: "labels",
      type: "Partial<PeekCardLabels>",
      defaultValue: '{ trigger: "查看预览" }',
      description: "覆盖默认触发器文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "预览面板附加类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "预览面板内联样式。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "指标与底栏之间的自定义扩展内容。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开状态变化时触发。",
    },
  ],
  accessibility: [
    "完整保留原生链接语义，同时支持鼠标悬停防抖与键盘聚焦展开预览。",
    "Escape 关闭预览；打开状态支持受控与非受控，状态指示点仅作装饰并配有可见文字。",
  ],
};
