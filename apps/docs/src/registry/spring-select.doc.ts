/**
 * Spring Select 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const SPRING_SELECT_DOC: ComponentDoc = {
  slug: "spring-select",
  name: "Spring Select",
  description:
    "极简弹性下拉选择器：轻盈发丝边框与半透明磨砂弹层，支持单选与多选芯片（multiple）、分组菜单、状态圆点、一键清空与校验反馈。",
  category: "forms",
  registryName: "spring-select",
  usage: `import { useState } from "react";
import { SpringSelect } from "@/components/ui/spring-select";

export function StackField() {
  const [stack, setStack] = useState<string[]>(["react"]);
  return (
    <SpringSelect
      multiple
      label="技术栈"
      maxTagCount={2}
      clearable
      value={stack}
      onValueChange={setStack}
      labels={{ selectedCount: (count) => \`已选 \${count} 项\` }}
      options={[
        { value: "nextjs", label: "Next.js", badge: "v16" },
        { value: "react", label: "React", badge: "v19" },
        { value: "tailwind", label: "Tailwind CSS", badge: "v4" },
      ]}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "spring-select-basic",
      name: "弹性下拉选择",
      description: "极简发丝描边与半透明磨砂弹层，支持方向键导航、Home/End、首字母跳转与外部重置。",
      file: "spring-select/basic.tsx",
    },
    {
      slug: "multi",
      name: "多选与标签芯片",
      description:
        "传入 multiple 开启多选模式，面板内带复选框与底部批量清空，触发器自动折叠超出芯片（+N）。",
      file: "spring-select/multi.tsx",
      directory: false,
    },
    {
      slug: "model-picker",
      name: "AI 模型分组选择器",
      description: "支持分组标题、线性图标、副标题回显与一键清空。",
      file: "spring-select/model-picker.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "四种视觉风格与圆角尺寸",
      description: "并排对比 default、filled、elevated、ghost 变体与 pill / lg / sm 组合。",
      file: "spring-select/variants.tsx",
      directory: false,
    },
    {
      slug: "env",
      name: "受控环境选择器",
      description: "以受控方式绑定发布环境状态，结合状态圆点与实时目标同步。",
      file: "spring-select/env.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "可清空、校验与禁用态",
      description: "展示一键清空（clearable）、错误校验（error + aria-invalid）与禁用锁定态。",
      file: "spring-select/states.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "options",
      type: "SpringSelectOption[]",
      defaultValue: "—",
      description: "选项列表（必填），支持 icon、description、badge、dot、group 与 disabled。",
    },
    {
      name: "value",
      type: "string | null | string[]",
      defaultValue: "—",
      description: "受控选中值；multiple 时为 string[]。",
    },
    {
      name: "defaultValue",
      type: "string | null | string[]",
      defaultValue: "—",
      description: "非受控初始选中值。",
    },
    {
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description: "开启多选模式，触发器以芯片展示已选项。",
    },
    {
      name: "maxTagCount",
      type: "number",
      defaultValue: "3",
      description: "多选时最多展示的芯片数，超出折叠为 +N。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "上方字段标签，同时作为触发器的无障碍名称。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "—",
      description: "未选择时的占位文本。",
    },
    {
      name: "hint",
      type: "string",
      defaultValue: "—",
      description: "下方辅助提示文案。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误校验文案，传入时设置 aria-invalid 与 alert 提示。",
    },
    {
      name: "variant",
      type: '"default" | "filled" | "elevated" | "ghost"',
      defaultValue: '"default"',
      description: "触发器视觉风格：标准描边、柔灰填充、轻浮雕或极简幽灵。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "触发器高度尺寸。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "pill"',
      defaultValue: '"md"',
      description: "触发器圆角风格。",
    },
    {
      name: "tone",
      type: '"default" | "signal"',
      defaultValue: '"default"',
      description: "选中项强调色与勾选图标色调。",
    },
    {
      name: "prefix",
      type: "ReactNode",
      defaultValue: "—",
      description: "未选中时的前置图标。",
    },
    {
      name: "showSelectedDescription",
      type: "boolean",
      defaultValue: "false",
      description: "单选时是否在触发器内一并显示已选项的说明文案。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "选中值后在触发器右侧显示一键清空按钮（单选重置为 null，多选重置为 []）。",
    },
    {
      name: "popupHeader",
      type: "ReactNode",
      defaultValue: "—",
      description: "下拉弹层顶部说明栏。",
    },
    {
      name: "popupFooter",
      type: "ReactNode",
      defaultValue: "—",
      description: "下拉弹层底部提示栏（多选有值时默认展示已选计数与清空）。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "labels.empty",
      description: "options 为空时弹层内的自定义空态。",
    },
    {
      name: "labels",
      type: "Partial<SpringSelectLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部文案：clear、selectedCount、clearAll、empty。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用触发器。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "表单必填。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
    {
      name: "onValueChange",
      type: "(value: string | null | string[]) => void",
      defaultValue: "—",
      description: "选中值变化回调，随 multiple 推导单选或多选类型。",
    },
  ],
  accessibility: [
    "触发器具备具名 combobox 语义，浮层为 listbox，支持方向键、Home/End 与字母 typeahead。",
    "多选模式自动维护 aria-multiselectable 与 aria-selected 无障碍状态，连续勾选不关闭弹层。",
    "清空按钮独立于触发器之外渲染（无嵌套按钮）；传入 error 时自动设置 aria-invalid 与 alert 提示。",
  ],
};
