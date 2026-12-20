/**
 * Toggle 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TOGGLE_DOC: ComponentDoc = {
  slug: "toggle",
  name: "Toggle",
  description: "双状态按钮，用于加粗、固定或显示状态等即时切换；按下状态支持受控与非受控两种用法。",
  category: "forms",
  registryName: "toggle",
  usage: `import { Toggle } from "@/components/ui/toggle";
import { useState } from "react";

export function Demo() {
  const [pinned, setPinned] = useState(false);
  return (
    <Toggle pressed={pinned} onPressedChange={setPinned}>
      固定到侧栏
    </Toggle>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "toggle-basic",
      name: "受控与非受控",
      description: "左侧按钮由外部状态受控，右侧按钮以 defaultPressed 非受控切换。",
      file: "toggle/basic.tsx",
    },
  ],
  api: [
    { name: "children", type: "ReactNode", defaultValue: "—", description: "按钮内容。" },
    { name: "pressed", type: "boolean", defaultValue: "—", description: "受控的按下状态。" },
    {
      name: "defaultPressed",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始按下状态。",
    },
    { name: "disabled", type: "boolean", defaultValue: "false", description: "禁用切换。" },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "在分组容器中标识该按钮的值。",
    },
    {
      name: "variant",
      type: '"default" | "outline"',
      defaultValue: '"default"',
      description: "视觉变体。",
    },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      defaultValue: '"default"',
      description: "尺寸。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "—",
      description: "仅图标等无可见文字时的无障碍名称。",
    },
    {
      name: "onPressedChange",
      type: "(pressed: boolean) => void",
      defaultValue: "—",
      description: "按下状态变化回调；受控模式下由使用者据此更新 pressed。",
    },
  ],
  accessibility: [
    "使用原生 button 与 aria-pressed 表达双状态，保留 Enter / Space 键盘行为。",
    "仅图标的切换按钮需提供 aria-label；禁用态不可聚焦触发。",
  ],
};
