/**
 * Field 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const FIELD_DOC: ComponentDoc = {
  slug: "field",
  name: "Field",
  description: "一个完整表单字段。把标签、说明、外部错误、控制件与校验规则组合为高层接口。",
  category: "forms",
  registryName: "field",
  usage: `import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export function Demo() {
  const [email, setEmail] = useState("");
  return (
    <Field
      name="email"
      required
      label="邮箱"
      error={email && !email.includes("@") ? "请输入有效的邮箱地址" : undefined}
      control={<Input type="email" value={email} onValueChange={setEmail} />}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "field-basic",
      name: "基本用法",
      description: "在 Form 内提交时执行自定义校验，并自动关联标签与描述。",
      file: "field/basic.tsx",
    },
    {
      slug: "horizontal",
      name: "水平对齐表单行",
      description: '开启 layout="horizontal"，在桌面端呈现左对齐标签列与右侧输入列。',
      file: "field/horizontal.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "必填、选填、外部错误与禁用态",
      description: "展示 required、optional、外部受控 error 错误态与 disabled 禁用字段。",
      file: "field/states.tsx",
      directory: false,
    },
    {
      slug: "live-validation",
      name: "字数统计与实时错误反馈",
      description: "结合 Textarea 实时更新剩余字数并在超限时切换 error 校验提示。",
      file: "field/live-validation.tsx",
      directory: false,
    },
    {
      slug: "composed",
      name: "多控件作品投稿表单",
      description: "在 Form 内统一用 Field 编排 Input、Select 与 Textarea 形成完整表单。",
      file: "field/composed.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见标签，同时作为控制件的可访问名称。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "辅助说明，自动经 aria-describedby 关联到控制件。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "外部受控错误提示（独立使用或服务端校验返回时）；传入时自动标记 invalid。",
    },
    {
      name: "control",
      type: "ReactNode",
      defaultValue: "—",
      description: "字段控制件，通常是 Input、Textarea 或 Select。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "字段名称，用于表单提交与校验错误映射。",
    },
    {
      name: "validate",
      type: "(value: unknown) => string | string[] | null | void",
      defaultValue: "—",
      description: "Form 生命周期内的自定义校验函数；返回错误文案即视为不合法。",
    },
    {
      name: "validationMode",
      type: '"onSubmit" | "onBlur" | "onChange"',
      defaultValue: '"onSubmit"',
      description: "自定义校验的触发时机。",
    },
    {
      name: "layout",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "布局方向；horizontal 在桌面端呈现左侧标签列。",
    },
    {
      name: "invalid",
      type: "boolean",
      defaultValue: "—",
      description: "显式标记字段不合法；省略时由 error 或校验结果决定。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "显示视觉必填星号；真实约束仍应放在 control 上。",
    },
    {
      name: "optional",
      type: "boolean",
      defaultValue: "false",
      description: "非必填字段在标签旁显示选填提示。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个字段。",
    },
    {
      name: "labels",
      type: "Partial<FieldLabels>",
      defaultValue: '{ optional: "选填" }',
      description: "覆盖组件内部文案（选填提示）。",
    },
  ],
  accessibility: [
    "自动关联标签、描述、错误与控制件。",
    "支持独立的外部 error 提示，也可放在 Form 内接入完整提交校验生命周期。",
  ],
};
