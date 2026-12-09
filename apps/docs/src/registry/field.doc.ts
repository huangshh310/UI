/**
 * Field 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { FieldBasic } from "@/demos/field/basic";
import FieldComposedDemo from "@/demos/field/composed";
import FieldHorizontalDemo from "@/demos/field/horizontal";
import FieldLiveValidationDemo from "@/demos/field/live-validation";
import FieldStatesDemo from "@/demos/field/states";
import type { ComponentDoc } from "./registry.types";

export const FIELD_DOC: ComponentDoc = {
  slug: "field",
  name: "Field",
  description: "一个完整表单字段。把标签、说明、外部错误、控制件与校验规则组合为高层接口。",
  category: "forms",
  registryName: "field",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function Demo() {
  return <Field name="email" required label="邮箱" control={<Input type="email" />} />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "field-basic",
      name: "基本用法",
      description: "在 Form 内提交时执行自定义校验，并自动关联标签与描述。",
      file: "field/basic.tsx",
      Demo: FieldBasic,
    },
    {
      slug: "horizontal",
      name: "水平对齐表单行",
      description: '开启 layout="horizontal"，在桌面端呈现左对齐标签列与右侧输入列。',
      file: "field/horizontal.tsx",
      Demo: FieldHorizontalDemo,
      directory: false,
    },
    {
      slug: "states",
      name: "必填、选填、外部错误与禁用态",
      description: "展示 required、optional、外部受控 error 错误态与 disabled 禁用字段。",
      file: "field/states.tsx",
      Demo: FieldStatesDemo,
      directory: false,
    },
    {
      slug: "live-validation",
      name: "字数统计与实时错误反馈",
      description: "结合 Textarea 实时更新剩余字数并在超限时切换 error 校验提示。",
      file: "field/live-validation.tsx",
      Demo: FieldLiveValidationDemo,
      directory: false,
    },
    {
      slug: "composed",
      name: "多控件作品投稿表单",
      description: "在 Form 内统一用 Field 编排 Input、Select 与 Textarea 形成完整表单。",
      file: "field/composed.tsx",
      Demo: FieldComposedDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "label / description / error",
      type: "string / string / string",
      defaultValue: "—",
      description: "可见标签、辅助说明与外部受控错误提示（传入 error 时自动标记 invalid）。",
    },
    {
      name: "control",
      type: "ReactNode",
      defaultValue: "—",
      description: "字段控制件，通常是 Input、Textarea 或 Select。",
    },
    {
      name: "validate / validationMode",
      type: '(value: unknown) => string | string[] | null | void / "onSubmit" | "onBlur" | "onChange"',
      defaultValue: '— / "onSubmit"',
      description: "Form 生命周期内的自定义校验函数与触发时机。",
    },
    {
      name: "layout / required / optional / disabled",
      type: '"vertical" | "horizontal" / boolean',
      defaultValue: '"vertical" / false',
      description: "布局方向、视觉必填/选填提示与整字段禁用状态。",
    },
  ],
  accessibility: [
    "自动关联标签、描述、错误与控制件。",
    "支持独立的外部 error 提示，也可放在 Form 内接入完整提交校验生命周期。",
  ],
};
