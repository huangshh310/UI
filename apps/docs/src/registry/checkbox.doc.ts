/**
 * Checkbox 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { CheckboxBasic } from "@/demos/checkbox/basic";
import type { ComponentDoc } from "./registry.types";

export const CHECKBOX_DOC: ComponentDoc = {
  slug: "checkbox",
  name: "Checkbox",
  description: "标准复选框。支持标签、说明、错误、半选与表单隐藏输入。",
  category: "forms",
  registryName: "checkbox",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Checkbox } from "@/components/ui/checkbox";

export function Demo() {
  return <Checkbox label="接收产品更新" defaultChecked />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "checkbox-basic",
      name: "基本用法",
      description: "点击标签或按空格切换选中状态。",
      file: "checkbox/basic.tsx",
      Demo: CheckboxBasic,
    },
  ],
  api: [
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见标签；不传时只渲染控制件。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "标签下方的辅助说明。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误文案；存在时标记 aria-invalid。",
    },
    {
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: "半选状态。",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "—",
      description: "选中状态变化回调。",
    },
  ],
  accessibility: [
    "支持键盘空格切换与隐藏表单输入。",
    "label 与控制件通过 htmlFor/id 关联，点击文本即可切换。",
  ],
};
