/**
 * Form 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const FORM_DOC: ComponentDoc = {
  slug: "form",
  name: "Form",
  description:
    "极简模块化无障碍表单系统，支持表面与控件变体继承、水平分栏布局、分组操作栏与实时校验联动。",
  category: "forms",
  registryName: "form",
  usage: `import { Form, FormField, FormLabel, FormInput, FormError, FormActions } from "@/components/ui/form";
import { useState } from "react";

export function Demo({ serverErrors, onSave }: {
  serverErrors?: Record<string, string>;
  onSave: (values: Record<string, unknown>) => void;
}) {
  const [email, setEmail] = useState("");
  return (
    <Form variant="card" errors={serverErrors} onFormSubmit={onSave} labels={{ optional: "可不填" }}>
      <FormField name="email">
        <FormLabel required>邮箱</FormLabel>
        <FormInput
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@studio.dev"
        />
        <FormError />
      </FormField>
      <FormActions>
        <button type="submit">保存</button>
      </FormActions>
    </Form>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "form-basic",
      name: "可组合表单与校验",
      description: "包含文本输入、多行输入、紧凑单选卡片、选填标注与自定义校验错误提示。",
      file: "form/basic.tsx",
    },
    {
      slug: "variants",
      name: "填充风变体与服务端错误回显",
      description: "展示 subtle 表面、filled 控件继承、双列单选网格与外部 errors 状态联动。",
      file: "form/variants.tsx",
      directory: false,
    },
    {
      slug: "profile",
      name: "分组与水平分栏设置表单",
      description: '组合 FormSection、layout="horizontal" 与失焦校验（onBlur）构建设置面板。',
      file: "form/profile.tsx",
      directory: false,
    },
    {
      slug: "webhook",
      name: "URL 格式校验配置表单",
      description: "演示原生 URL 校验与提交回调，自动联动错误提示与无障碍描述。",
      file: "form/webhook.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "card" | "subtle"',
      defaultValue: '"default"',
      description: "表单容器外观：无框、发丝卡片或柔灰面板。",
    },
    {
      name: "density",
      type: '"default" | "compact" | "relaxed"',
      defaultValue: '"default"',
      description: "字段垂直间距密度。",
    },
    {
      name: "controlVariant",
      type: '"default" | "filled" | "ghost"',
      defaultValue: '"default"',
      description: "透传给内部 FormInput 与 FormTextarea 的默认外观。",
    },
    {
      name: "controlSize",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "透传给内部 FormInput 与 FormTextarea 的默认尺寸。",
    },
    {
      name: "controlRadius",
      type: '"md" | "lg" | "pill"',
      defaultValue: '"md"',
      description: "透传给内部 FormInput 的默认圆角。",
    },
    {
      name: "validationMode",
      type: '"onSubmit" | "onBlur" | "onChange"',
      defaultValue: '"onSubmit"',
      description: "表单触发校验的时机。",
    },
    {
      name: "errors",
      type: "Record<string, string | string[]>",
      defaultValue: "—",
      description: "外部（如服务端）返回的字段错误映射。",
    },
    {
      name: "labels",
      type: "Partial<FormLabels>",
      defaultValue: '{ optional: "选填" }',
      description: "覆盖表单内部文案（FormLabel 的选填徽标），作用于全部子部件。",
    },
    {
      name: "onFormSubmit",
      type: "(values: Record<string, unknown>) => void",
      defaultValue: "—",
      description: "全部字段校验通过后提交的回调。",
    },
    {
      name: "FormField.name",
      type: "string",
      defaultValue: "—",
      description: "字段名称，用于提交取值与 errors 映射。",
    },
    {
      name: "FormField.layout",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "单字段排布方向：纵向堆叠或桌面端左右分栏。",
    },
    {
      name: "FormField.validate",
      type: "(value: unknown) => string | string[] | null | void",
      defaultValue: "—",
      description: "自定义校验函数；返回错误文案即视为不合法。",
    },
    {
      name: "FormField.disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个字段。",
    },
    {
      name: "FormLabel.required",
      type: "boolean",
      defaultValue: "false",
      description: "显示必填星号（仅视觉，约束放在控件 required 上）。",
    },
    {
      name: "FormLabel.optional",
      type: "boolean",
      defaultValue: "false",
      description: "显示柔和的选填徽标。",
    },
    {
      name: "FormLabel.labels",
      type: "Partial<FormLabels>",
      defaultValue: "继承 Form labels",
      description: "覆盖单个标签的文案，优先于 Form 的 labels。",
    },
    {
      name: "FormSection",
      type: "Compound part",
      defaultValue: "—",
      description: "带标题和分割线的字段分组容器。",
    },
    {
      name: "FormActions.align",
      type: '"start" | "end" | "between"',
      defaultValue: '"between"',
      description: "底部操作栏对齐方式。",
    },
    {
      name: "FormRadioGroup.value",
      type: "string",
      defaultValue: "—",
      description: "受控选中值。",
    },
    {
      name: "FormRadioGroup.defaultValue",
      type: "string",
      defaultValue: "—",
      description: "非受控初始选中值。",
    },
    {
      name: "FormRadioGroup.onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "选中项变化时触发。",
    },
    {
      name: "FormRadioGroup.orientation",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "选项排布：纵向列表或双列网格。",
    },
    {
      name: "FormRadioItem.variant",
      type: '"card" | "compact" | "minimal"',
      defaultValue: '"card"',
      description: "单选项外观。",
    },
    {
      name: "FormRadioItem.badge",
      type: "string",
      defaultValue: "—",
      description: "右侧辅助徽章（如推荐、免费）。",
    },
  ],
  accessibility: [
    "FormField 自动为标签、控件、说明与错误提示生成并关联 id、aria-describedby 和 aria-invalid。",
    "校验失败时阻止提交，并将焦点定位到首个无效字段。",
    "FormRadioGroup 遵循 WAI-ARIA radiogroup 键盘约定，支持方向键切换选项。",
  ],
};
