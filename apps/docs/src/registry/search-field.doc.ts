/**
 * SearchField 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const SEARCH_FIELD_DOC: ComponentDoc = {
  slug: "search-field",
  name: "SearchField",
  description: "带搜索图标和清空按钮的搜索输入框，使用原生 searchbox 语义。",
  category: "forms",
  registryName: "search-field",
  usage: `import { useState } from "react";
import { SearchField } from "@/components/ui/search-field";

export function Demo() {
  const [query, setQuery] = useState("");
  return (
    <SearchField
      label="搜索"
      placeholder="搜索组件…"
      value={query}
      onValueChange={setQuery}
      onClear={() => trackClear()}
      labels={{ clear: "清空关键词" }}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "search-field-basic",
      name: "基本用法",
      description: "展示受控搜索词、搜索图标和一键清空。",
      file: "search-field/basic.tsx",
    },
  ],
  api: [
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控搜索词。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "非受控初始搜索词。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "搜索词变化回调，清空时回报空字符串。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "输入框上方的可见标签，同时作为可访问名称。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "输入框下方的说明文字。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "—",
      description: "错误提示，存在时输入框标记 aria-invalid。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "—",
      description: "原生占位文字。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入，同时隐藏清空按钮。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读，同时隐藏清空按钮。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "原生必填校验。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "true",
      description: "有内容时是否显示清空按钮。",
    },
    {
      name: "onClear",
      type: "() => void",
      defaultValue: "—",
      description: "点击清空按钮后的回调（值已重置为空字符串）。",
    },
    {
      name: "onChange",
      type: "(event: ChangeEvent<HTMLInputElement>) => void",
      defaultValue: "—",
      description: "原生输入事件回调。",
    },
    {
      name: "labels",
      type: "Partial<SearchFieldLabels>",
      defaultValue: '{ clear: "清空搜索" }',
      description: "覆盖组件内部文案，如清空按钮的无障碍名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
  ],
  accessibility: [
    "输入框使用 type=search，暴露原生 searchbox 角色。",
    "清空按钮默认可访问名称为“清空搜索”，可经 labels.clear 按语言覆盖。",
  ],
};
