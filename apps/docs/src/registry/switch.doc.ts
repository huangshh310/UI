/**
 * Switch 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { SwitchBasic } from "@/demos/switch/basic";
import type { ComponentDoc } from "./registry.types";

export const SWITCH_DOC: ComponentDoc = {
  slug: "switch",
  name: "Switch",
  description: "二元设置开关。支持标签、说明、受控状态和表单隐藏输入。",
  category: "forms",
  registryName: "switch",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Switch } from "@/components/ui/switch";

export function Demo() {
  return <Switch label="自动保存" defaultChecked />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "switch-basic",
      name: "基本用法",
      description: "点击标签或按空格切换开关。",
      file: "switch/basic.tsx",
      Demo: SwitchBasic,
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
  ],
  accessibility: [
    '使用 role="switch"、键盘空格切换与隐藏表单输入。',
    "用户要求减少动态效果时，全局 motion-reduce 规则会削弱过渡。",
  ],
};
