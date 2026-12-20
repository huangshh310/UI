/**
 * Switch 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const SWITCH_DOC: ComponentDoc = {
  slug: "switch",
  name: "Switch",
  description: "二元设置开关。支持标签、说明、受控状态和表单隐藏输入。",
  category: "forms",
  registryName: "switch",
  usage: `import { Switch } from "@/components/ui/switch";
import { useState } from "react";

export function Demo() {
  const [checked, setChecked] = useState(true);
  return <Switch label="自动保存" checked={checked} onCheckedChange={setChecked} />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "switch-basic",
      name: "基本用法",
      description: "点击标签或按空格切换开关。",
      file: "switch/basic.tsx",
    },
  ],
  api: [
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见标签；不传时只渲染开关。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "标签下方的辅助说明。",
    },
    {
      name: "checked",
      type: "boolean",
      defaultValue: "—",
      description: "受控状态。",
    },
    {
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始状态。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "—",
      description: "状态变化回调。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "轨道与拇指尺寸。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用开关。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：保留焦点但不可切换。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "提供后渲染隐藏表单输入参与提交。",
    },
  ],
  accessibility: [
    '使用 role="switch"、键盘空格切换与隐藏表单输入。',
    "用户要求减少动态效果时，全局 motion-reduce 规则会削弱过渡。",
  ],
};
