/**
 * Toggle 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { ToggleBasic } from "@/demos/toggle/basic";
import type { ComponentDoc } from "./registry.types";

export const TOGGLE_DOC: ComponentDoc = {
  slug: "toggle",
  name: "Toggle",
  description: "双状态按钮，用于加粗、固定或显示状态等即时切换。",
  category: "forms",
  registryName: "toggle",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Toggle } from "@/components/ui/toggle";

export function Demo() {
  return <Toggle>固定</Toggle>;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "toggle-basic",
      name: "基本用法",
      description: "点击后在按下与未按下之间切换。",
      file: "toggle/basic.tsx",
      Demo: ToggleBasic,
    },
  ],
  api: [
    {
      name: "pressed / defaultPressed",
      type: "boolean",
      defaultValue: "false",
      description: "受控或初始按下状态。",
    },
    {
      name: "onPressedChange",
      type: "(pressed: boolean) => void",
      defaultValue: "—",
      description: "状态变化回调。",
    },
  ],
  accessibility: ["使用 aria-pressed 表达双状态，保留原生按钮键盘行为。"],
};
