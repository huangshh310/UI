import type { ComponentDoc } from "./registry.types";

export const SEGMENTED_CONTROL_DOC: ComponentDoc = {
  slug: "segmented-control",
  name: "Segmented Control",
  description:
    "内凹轨道配物理抬升弹簧滑块的分段控制器，支持 default / glass / signal 质感、三档尺寸、图标、徽章、整体与单项禁用和方向键切换；选中值支持受控与非受控。",
  category: "navigation",
  registryName: "segmented-control",
  createdAt: "2026-11-22",
  usage: `import { useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";

export function ViewSwitch() {
  const [view, setView] = useState("chat");
  return (
    <SegmentedControl
      ariaLabel="会话模式"
      variant="signal"
      value={view}
      onValueChange={setView}
      items={[
        { value: "chat", label: "对话" },
        { value: "voice", label: "语音", badge: "Live" },
        { value: "research", label: "研究", disabled: true },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "物理抬升滑块与徽章分段器",
      description: "采用 layoutId 弹簧物理驱动激活滑块，在内凹轨道内呈现真实的 C 端卡片层次。",
      file: "segmented-control/basic.tsx",
    },
    {
      slug: "variants",
      name: "磨砂玻璃、信号蓝与图标分段器",
      description: "展示 glass 与 signal 两种质感变体、sm/md 尺寸、图标搭配及禁用项跳过。",
      file: "segmented-control/variants.tsx",
      directory: false,
    },
    {
      slug: "density",
      name: "三档视图密度切换器",
      description: "非受控模式下用于快速切换列表或画布的紧凑/标准/宽松密度。",
      file: "segmented-control/density.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "SegmentedControlItem[]",
      defaultValue: "必填",
      description: "分段项列表，支持 icon、badge 与 disabled",
    },
    {
      name: "variant",
      type: '"default" | "glass" | "signal"',
      defaultValue: '"default"',
      description: "视觉质感：默认凹槽、磨砂玻璃或信号蓝实底",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "控件高度与字号规格",
    },
    {
      name: "fullWidth",
      type: "boolean",
      defaultValue: "false",
      description: "是否撑满容器宽度等分排布",
    },
    { name: "value", type: "string", defaultValue: "—", description: "受控当前值" },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "首项 value",
      description: "非受控初始值",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "切换回调",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个分段控制器；单项禁用使用 items[].disabled",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点类名" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式" },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"分段切换器"',
      description: "外层控件无障碍名称",
    },
  ],
  accessibility: [
    '外层为 role="radiogroup" 并以 ariaLabel 命名，分段按钮为 role="radio" + aria-checked，采用漫游 tabIndex，只有选中项进入 Tab 序列。',
    "支持左右方向键、Home / End 切换（自动跳过禁用项）且同步移动键盘焦点；整体禁用时根节点标记 aria-disabled。",
    "滑块弹簧动效遵循 prefers-reduced-motion。",
  ],
};
