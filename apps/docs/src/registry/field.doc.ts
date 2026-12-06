/**
 * Field 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { FieldBasic } from "@/demos/field/basic";
import type { ComponentDoc } from "./registry.types";

export const FIELD_DOC: ComponentDoc = {
  slug: "field",
  name: "Field",
  description: "一个完整表单字段。把标签、说明、控制件和校验规则组合为一个高层接口。",
  category: "forms",
  registryName: "field",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function Demo() {
  return <Field name="email" label="邮箱" control={<Input type="email" />} />;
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
  ],
  api: [
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见字段标签。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "标签下方的辅助说明。",
    },
    {
      name: "control",
      type: "ReactNode",
      defaultValue: "—",
      description: "字段控制件，通常是 Input 或 Textarea。",
    },
    {
      name: "validate",
      type: "(value: unknown) => string | string[] | null | void",
      defaultValue: "—",
      description: "自定义校验函数。",
    },
    {
      name: "layout",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "标签与控制件排列方式。",
    },
  ],
  accessibility: [
    "自动关联标签、描述、错误与控制件。",
    "自定义提交校验需要放在 matt-ui Form 内，因为 Form 提供提交校验生命周期。",
  ],
};
