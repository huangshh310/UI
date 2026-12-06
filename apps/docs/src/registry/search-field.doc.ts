/**
 * SearchField 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { SearchFieldBasic } from "@/demos/search-field/basic";
import type { ComponentDoc } from "./registry.types";

export const SEARCH_FIELD_DOC: ComponentDoc = {
  slug: "search-field",
  name: "SearchField",
  description: "带搜索图标和清空按钮的搜索输入框，使用原生 searchbox 语义。",
  category: "forms",
  registryName: "search-field",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
    "lucide-react",
  ],
  usage: `import { SearchField } from "@/components/ui/search-field";

export function Demo() {
  return <SearchField label="搜索" placeholder="搜索组件…" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "search-field-basic",
      name: "基本用法",
      description: "展示受控搜索词、搜索图标和一键清空。",
      file: "search-field/basic.tsx",
      Demo: SearchFieldBasic,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: "string",
      defaultValue: '""',
      description: "受控或非受控的搜索词。",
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
      description: "点击清空按钮后的附加回调。",
    },
  ],
  accessibility: [
    "输入框使用 type=search，暴露原生 searchbox 角色。",
    "清空按钮具有“清空搜索”的可访问名称。",
  ],
};
