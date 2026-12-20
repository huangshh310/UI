/**
 * CheckboxGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const CHECKBOX_GROUP_DOC: ComponentDoc = {
  slug: "checkbox-group",
  name: "CheckboxGroup",
  description: "共享一个字符串数组值的一组复选框，可显示父级全选控制。",
  category: "forms",
  registryName: "checkbox-group",
  usage: `import { useState } from "react";
import { CheckboxGroup } from "@/components/ui/checkbox-group";

const CHANNELS = [
  { value: "email", label: "电子邮件" },
  { value: "sms", label: "短信" },
];

export function Demo() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <CheckboxGroup
      aria-label="通知渠道"
      showParent
      labels={{ parent: "全部渠道" }}
      options={CHANNELS}
      value={value}
      onValueChange={setValue}
      error={value.length ? undefined : "至少选择一个渠道"}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "checkbox-group-basic",
      name: "基本用法",
      description: "勾选子项维护数组值；父级控制可全选、清空并进入半选态。",
      file: "checkbox-group/basic.tsx",
    },
  ],
  api: [
    {
      name: "options",
      type: "CheckboxGroupOption[]",
      defaultValue: "—",
      description: "选项数组，每项含 value、label、description、icon、disabled。",
    },
    {
      name: "value",
      type: "string[]",
      defaultValue: "—",
      description: "受控选中值。",
    },
    {
      name: "defaultValue",
      type: "string[]",
      defaultValue: "—",
      description: "非受控初始选中值。",
    },
    {
      name: "showParent",
      type: "boolean",
      defaultValue: "false",
      description: "显示父级全选控制。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，透传至各子复选框。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整组。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：子项可聚焦但不可切换。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误提示，渲染为 role=alert 并经 aria-describedby 关联到组。",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "选项排布方向。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "复选框尺寸。",
    },
    {
      name: "shape",
      type: '"rounded" | "circle" | "square"',
      defaultValue: '"rounded"',
      description: "复选框外形。",
    },
    {
      name: "tone",
      type: '"primary" | "signal" | "destructive"',
      defaultValue: '"primary"',
      description: "选中强调色调。",
    },
    {
      name: "labels",
      type: "Partial<CheckboxGroupLabels>",
      defaultValue: '{ parent: "全部" }',
      description: "覆盖内部文案（父级全选标签）。",
    },
    {
      name: "onValueChange",
      type: "(value: string[]) => void",
      defaultValue: "—",
      description: "选中值变化回调。",
    },
  ],
  accessibility: [
    "父级控制支持半选与全选状态。",
    "禁用的父级组会把 disabled 传播到所有子项。",
    "error 以 role=alert 播报，并经 aria-describedby 关联到 role=group 容器。",
  ],
};
