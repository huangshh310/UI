import type { ComponentDoc } from "./registry.types";

export const DIRECTIONAL_TOOLTIP_DOC: ComponentDoc = {
  slug: "directional-tooltip",
  name: "Directional Tooltip",
  description:
    "方向感知提示气泡，沿弹出轴线平滑滑入，内置快捷键键帽、共享延迟组与磨砂/反色/轻透三种风格；显示状态支持受控（open）与非受控（defaultOpen）。",
  category: "overlays",
  registryName: "directional-tooltip",
  usage: `import { useState } from "react";
import { DirectionalTooltip } from "@/components/ui/directional-tooltip";

export function CopyButton() {
  // 受控：由使用者决定提示何时显示，例如复制成功后保持显示
  const [open, setOpen] = useState(false);
  return (
    <DirectionalTooltip
      content="复制链接"
      shortcut="⌘C"
      variant="inverted"
      side="top"
      open={open}
      onOpenChange={setOpen}
    >
      <button type="button">复制</button>
    </DirectionalTooltip>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "四方向滑入",
      description: "同一 Provider 组内快速切换相邻按钮时无需重复等待延迟。",
      file: "directional-tooltip/basic.tsx",
    },
    {
      slug: "toolbar",
      name: "工具栏快捷键提示",
      description: "共享 TooltipProvider 实现图标工具栏间零延迟连续切换与反色快捷键键帽标注。",
      file: "directional-tooltip/toolbar.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "风格变体对比",
      description: "对比 default 磨砂、inverted 高对比反色与 glass 轻透玻璃三种提示气泡质感。",
      file: "directional-tooltip/variants.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "content", type: "ReactNode", defaultValue: "必填", description: "提示内容" },
    {
      name: "shortcut",
      type: "string",
      defaultValue: "—",
      description: "快捷键标注，以等宽键帽渲染在提示右侧",
    },
    {
      name: "children",
      type: "ReactElement",
      defaultValue: "必填",
      description: "触发元素（按钮、链接等可聚焦交互元素）",
    },
    {
      name: "variant",
      type: '"default" | "inverted" | "glass"',
      defaultValue: '"default"',
      description: "气泡视觉风格：磨砂浅浮层、高对比反色或轻透玻璃",
    },
    { name: "size", type: '"sm" | "md"', defaultValue: '"sm"', description: "气泡尺寸密度" },
    {
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      defaultValue: '"top"',
      description: "弹出方向，决定入场滑动轴线",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"center"',
      description: "相对触发元素的对齐方式",
    },
    {
      name: "sideOffset",
      type: "number",
      defaultValue: "8",
      description: "与触发元素的间距（像素）",
    },
    { name: "delay", type: "number", defaultValue: "220", description: "悬停触发延迟（毫秒）" },
    { name: "showArrow", type: "boolean", defaultValue: "true", description: "是否显示指示箭头" },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控显示状态" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式下的初始显示状态",
    },
    { name: "className", type: "string", defaultValue: "—", description: "追加到气泡的类名" },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "悬停、聚焦或 Escape 导致显示状态变化时触发",
    },
  ],
  accessibility: [
    "悬停与键盘聚焦同步触发，按 Escape 可即时收起提示，不阻塞键盘操作。",
    "入场滑动过渡遵循 prefers-reduced-motion，减少动态效果时直接显隐。",
  ],
};
