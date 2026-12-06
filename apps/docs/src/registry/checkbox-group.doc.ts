/**
 * CheckboxGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { CheckboxGroupBasic } from "@/demos/checkbox-group/basic";
import type { ComponentDoc } from "./registry.types";

export const CHECKBOX_GROUP_DOC: ComponentDoc = {
  slug: "checkbox-group",
  name: "CheckboxGroup",
  description: "共享一个字符串数组值的一组复选框，可显示父级全选控制。",
  category: "forms",
  registryName: "checkbox-group",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { CheckboxGroup } from "@/components/ui/checkbox-group";

export function Demo() {
  return <CheckboxGroup showParent options={[{ value: "email", label: "电子邮件" }]} />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "checkbox-group-basic",
      name: "基本用法",
      description: "勾选子项维护数组值；父级控制可全选、清空并进入半选态。",
      file: "checkbox-group/basic.tsx",
      Demo: CheckboxGroupBasic,
    },
  ],
  api: [
    {
      name: "options",
      type: "CheckboxGroupOption[]",
      defaultValue: "—",
      description: "选项数组，每项含 value、label、description、disabled。",
    },
    {
      name: "value",
      type: "string[]",
      defaultValue: "—",
      description: "受控数组值。",
    },
    {
      name: "defaultValue",
      type: "string[]",
      defaultValue: "—",
      description: "非受控初始数组值。",
    },
    {
      name: "showParent",
      type: "boolean",
      defaultValue: "false",
      description: "显示父级全选控制。",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "选项排布方向。",
    },
  ],
  accessibility: ["父级控制支持半选与全选状态。", "禁用的父级组会把 disabled 传播到所有子项。"],
};
