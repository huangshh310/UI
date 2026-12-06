/**
 * TagsInput 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { TagsInputBasic } from "@/demos/tags-input/basic";
import type { ComponentDoc } from "./registry.types";

export const TAGS_INPUT_DOC: ComponentDoc = {
  slug: "tags-input",
  name: "TagsInput",
  description:
    "普通字符串标签输入框。按 Enter 或逗号把文本变成标签，支持去重、数量上限、删除与清空。",
  category: "forms",
  registryName: "tags-input",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
    "lucide-react",
  ],
  usage: `import { TagsInput } from "@/components/ui/tags-input";

export function Demo() {
  return <TagsInput label="技能" defaultValue={["react"]} max={5} clearable />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "tags-input-basic",
      name: "基本用法",
      description: "展示标签添加、去重、退格删除、一键清空、数量上限与禁用状态。",
      file: "tags-input/basic.tsx",
      Demo: TagsInputBasic,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: "string[]",
      defaultValue: "[]",
      description: "受控或非受控的标签数组。",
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
  ],
  accessibility: [
    "标签文本输入使用原生 textbox，并通过 label 关联可访问名称。",
    "每个移除按钮都有包含标签文本的 aria-label。",
    "结构化上下文胶囊不使用该组件；请使用 TokenInput。",
  ],
};
