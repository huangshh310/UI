/**
 * ToggleGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TOGGLE_GROUP_DOC: ComponentDoc = {
  slug: "toggle-group",
  name: "ToggleGroup",
  description: "共享选中状态的一组切换按钮，支持单选、多选、受控与非受控用法以及方向键漫游。",
  category: "forms",
  registryName: "toggle-group",
  usage: `import { ToggleGroup } from "@/components/ui/toggle-group";
import { useState } from "react";

export function Demo() {
  const [align, setAlign] = useState(["left"]);
  return (
    <ToggleGroup
      aria-label="文本对齐"
      value={align}
      onValueChange={setAlign}
      options={[
        { value: "left", label: "左对齐" },
        { value: "center", label: "居中" },
      ]}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "toggle-group-basic",
      name: "单选与多选",
      description: "非受控的单选对齐方式切换，以及受控的多选文字样式。",
      file: "toggle-group/basic.tsx",
    },
  ],
  api: [
    {
      name: "options",
      type: "ToggleGroupOption[]",
      defaultValue: "—",
      description: "选项值、标签、禁用状态与可选的无障碍名称。",
    },
    { name: "value", type: "string[]", defaultValue: "—", description: "受控的按下值列表。" },
    {
      name: "defaultValue",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始按下值列表。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description: "是否允许多个选项同时按下。",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "排列方向与方向键导航方向。",
    },
    { name: "disabled", type: "boolean", defaultValue: "false", description: "禁用整组。" },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      defaultValue: '"default"',
      description: "按钮尺寸。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
    { name: "aria-label", type: "string", defaultValue: "—", description: "组的无障碍名称。" },
    {
      name: "aria-labelledby",
      type: "string",
      defaultValue: "—",
      description: "以外部元素作为组的无障碍名称。",
    },
    {
      name: "onValueChange",
      type: "(value: string[]) => void",
      defaultValue: "—",
      description: "按下值列表变化回调；受控模式下由使用者据此更新 value。",
    },
  ],
  accessibility: [
    "组内方向键漫游，按钮通过 aria-pressed 表达状态。",
    "应通过 aria-label 或 aria-labelledby 为整组提供名称；仅图标的选项需设置 ariaLabel。",
  ],
};
