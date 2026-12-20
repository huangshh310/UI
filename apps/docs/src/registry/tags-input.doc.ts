/**
 * TagsInput 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const TAGS_INPUT_DOC: ComponentDoc = {
  slug: "tags-input",
  name: "TagsInput",
  description:
    "普通字符串标签输入框。按 Enter 或逗号把文本变成标签，支持去重、数量上限、删除与清空。",
  category: "forms",
  registryName: "tags-input",
  usage: `import { TagsInput } from "@/components/ui/tags-input";
import { useState } from "react";

export function Demo() {
  const [tags, setTags] = useState(["react"]);
  return (
    <TagsInput
      label="技能"
      value={tags}
      onValueChange={setTags}
      max={5}
      clearable
      labels={{ maxReached: (max) => \`最多 \${max} 项技能\` }}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "tags-input-basic",
      name: "基本用法",
      description: "展示标签添加、去重、退格删除、一键清空、数量上限与禁用状态。",
      file: "tags-input/basic.tsx",
    },
  ],
  api: [
    {
      name: "value",
      type: "string[]",
      defaultValue: "—",
      description: "受控标签数组。",
    },
    {
      name: "defaultValue",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始标签数组。",
    },
    {
      name: "onValueChange",
      type: "(value: string[]) => void",
      defaultValue: "—",
      description: "标签数组变化时回调新数组。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "可见标签，同时作为输入框可访问名称。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "辅助说明。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "校验错误提示，切换无效态。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "无标签时的占位文字。",
    },
    {
      name: "max",
      type: "number",
      defaultValue: "—",
      description: "最多允许的标签数量。",
    },
    {
      name: "validateTag",
      type: "(text: string) => true | string",
      defaultValue: "—",
      description: "返回 true 接受；返回字符串时拒绝并作为原因。",
    },
    {
      name: "allowDuplicates",
      type: "boolean",
      defaultValue: "false",
      description: "是否允许重复标签。",
    },
    {
      name: "onTagReject",
      type: "(rejections: TagsInputRejection[]) => void",
      defaultValue: "—",
      description: "重复、超限或校验失败时收到拒绝明细。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "显示一键清空按钮。",
    },
    {
      name: "tagTrailing",
      type: "(tag: string) => ReactNode",
      defaultValue: "—",
      description: "标签右侧的自定义内容。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "提供后渲染逗号拼接的隐藏 input 参与表单提交。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入与移除。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：展示标签但不可增删。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "无标签时输入框为必填。",
    },
    {
      name: "labels",
      type: "Partial<TagsInputLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖占位、移除/清空按钮名称与超限、重复、校验失败反馈。",
    },
  ],
  accessibility: [
    "标签文本输入使用原生 textbox，并通过 label 关联可访问名称。",
    "每个移除按钮都有包含标签文本的 aria-label，模板可经 labels.removeTag 覆盖。",
    "拒绝反馈以 role=alert 播报并同步 aria-invalid。",
    "结构化上下文胶囊不使用该组件；请使用 TokenInput。",
  ],
};
