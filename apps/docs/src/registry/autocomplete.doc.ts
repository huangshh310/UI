/**
 * Autocomplete 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { AutocompleteBasic } from "@/demos/autocomplete/basic";
import type { ComponentDoc } from "./registry.types";

export const AUTOCOMPLETE_DOC: ComponentDoc = {
  slug: "autocomplete",
  name: "Autocomplete",
  description: "以输入文本为值的搜索建议框，适合自由输入、搜索建议与单字段提交场景。",
  category: "forms",
  registryName: "autocomplete",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  usage: `import { Autocomplete } from "@/components/ui/autocomplete";

export function Demo() {
  return (
    <Autocomplete
      label="搜索技术"
      options={[
        { value: "next", label: "Next.js" },
        { value: "vite", label: "Vite" },
      ]}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "autocomplete-basic",
      name: "搜索建议回填",
      description: "输入关键词实时过滤建议，选择建议后回填当前输入文本。",
      file: "autocomplete/basic.tsx",
      Demo: AutocompleteBasic,
    },
  ],
  api: [
    {
      name: "options",
      type: "AutocompleteOption[]",
      defaultValue: "-",
      description: "建议项列表（必填），支持 description 与 disabled。",
    },
    {
      name: "value / defaultValue / onValueChange",
      type: "string",
      defaultValue: "-",
      description: "受控或非受控输入文本及变更回调。",
    },
    {
      name: "mode",
      type: `"list" | "both" | "inline" | "none"`,
      defaultValue: `"list"`,
      description: "控制列表过滤与行内自动补全的组合方式。",
    },
    {
      name: "label / hint / error",
      type: "string",
      defaultValue: "-",
      description: "标签、辅助说明与错误校验提示。",
    },
    {
      name: "emptyText / prefix",
      type: "string / ReactNode",
      defaultValue: `"没有匹配建议" / 搜索图标`,
      description: "无建议提示与输入框前置装饰。",
    },
  ],
  accessibility: [
    "输入框保持 combobox 语义，过滤过程中焦点稳定留在输入框内。",
    "建议项支持方向键高亮与 Enter 回填，清除按钮具有明确可访问名称。",
  ],
};
