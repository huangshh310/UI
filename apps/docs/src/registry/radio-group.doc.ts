/**
 * RadioGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const RADIO_GROUP_DOC: ComponentDoc = {
  slug: "radio-group",
  name: "RadioGroup",
  description: "共享一个值的一组单选项，支持方向键漫游和卡片式选项。",
  category: "forms",
  registryName: "radio-group",
  usage: `import { RadioGroup } from "@/components/ui/radio-group";
import { useState } from "react";

const PLANS = [
  { value: "free", label: "免费版" },
  { value: "pro", label: "专业版" },
];

export function Demo() {
  const [plan, setPlan] = useState<string>();
  return (
    <RadioGroup
      aria-label="套餐"
      name="plan"
      required
      options={PLANS}
      value={plan}
      onValueChange={setPlan}
      error={plan ? undefined : "请选择一个套餐"}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "radio-group-basic",
      name: "基本用法",
      description: "点击选择一项，方向键在选项之间移动。",
      file: "radio-group/basic.tsx",
    },
  ],
  api: [
    {
      name: "options",
      type: "RadioGroupOption[]",
      defaultValue: "—",
      description: "选项数组，每项含 value、label、description、badge、disabled。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控值。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "—",
      description: "非受控初始值。",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "选项排布方向。",
    },
    {
      name: "variant",
      type: '"default" | "card" | "minimal"',
      defaultValue: '"default"',
      description: "选项容器风格。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，参与原生表单提交。",
    },
    {
      name: "form",
      type: "string",
      defaultValue: "—",
      description: "关联的表单 id。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用全部选项。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：可聚焦但不可切换。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "必填。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description:
        "错误提示；渲染 role=alert 文案，标记 aria-invalid 并经 aria-describedby 关联到组。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "选中值变化时触发。",
    },
  ],
  accessibility: [
    "使用 roving tabindex 与方向键导航。",
    "每个选项通过内部标签文本获得独立可访问名称。",
    "error 以 role=alert 播报，并通过 aria-invalid 与 aria-describedby 关联到单选组。",
  ],
};
