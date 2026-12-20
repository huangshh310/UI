/**
 * Code Snippet Deck 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const CODE_SNIPPET_DECK_DOC: ComponentDoc = {
  slug: "code-snippet-deck",
  name: "Code Snippet Deck",
  description:
    "多语言交互式代码面板：支持曜石黑终端、双层浮雕画框与极简命令条，实时高亮参数代入、一键预设芯片、行号槽与自动换行。",
  category: "editors",
  registryName: "code-snippet-deck",
  usage: `import { useState } from "react";
import { CodeSnippetDeck } from "@/components/ui/code-snippet-deck";

const snippets = [
  { language: "curl", label: "cURL", code: "curl {{baseUrl}}/v1/projects?limit={{limit}}" },
  { language: "ts", label: "TypeScript", code: 'await fetch("{{baseUrl}}/v1/projects?limit={{limit}}");' },
];
const parameters = [
  { name: "baseUrl", label: "Base URL", defaultValue: "https://api.example.com" },
  { name: "limit", label: "Limit", defaultValue: "25", options: ["10", "25", "50"] },
];

export function Demo() {
  const [language, setLanguage] = useState("curl");
  const [values, setValues] = useState({ baseUrl: "https://api.example.com", limit: "25" });
  return (
    <CodeSnippetDeck
      variant="terminal"
      badge="GET"
      title="/v1/projects"
      allowWrapToggle
      snippets={snippets}
      parameters={parameters}
      language={language}
      onLanguageChange={setLanguage}
      values={values}
      onValuesChange={setValues}
      onCopy={(code, lang) => console.info("复制", lang, code)}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "code-snippet-deck-basic",
      name: "多语言交互代码卡",
      description:
        "曜石黑终端风格，切换语言页签或点击预设芯片时代码实时高亮代入，聚焦参数框联动聚焦对应片段。",
      file: "code-snippet-deck/basic.tsx",
    },
    {
      slug: "terminal",
      name: "多行 AI 接口与行号槽",
      description: "开启行号槽、按语言切换独立文件名、自动换行按钮与模型预设芯片。",
      file: "code-snippet-deck/terminal.tsx",
      directory: false,
    },
    {
      slug: "elevated",
      name: "双层浮雕画框与 Token 调试",
      description: "精致双层微边框外框，适合浅色文档页展示主题与配置文件。",
      file: "code-snippet-deck/elevated.tsx",
      directory: false,
    },
    {
      slug: "cli",
      name: "极简 CLI 安装命令条",
      description:
        "minimal 变体自动收起窗口装饰点，点选组件芯片即可更新 pnpm / npm / bun 安装命令。",
      file: "code-snippet-deck/cli.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "四种视觉风格对比",
      description: "一次性预览 default、terminal、elevated、minimal 四套视觉变体。",
      file: "code-snippet-deck/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "snippets",
      type: "Snippet[]",
      defaultValue: "—",
      description: "各语言的代码模板，支持可选 filename，模板中的 {{参数名}} 会被实时代入并高亮。",
    },
    {
      name: "parameters",
      type: "SnippetParameter[]",
      defaultValue: "[]",
      description: "可编辑的参数列表，支持 placeholder 与快捷预设芯片 options。",
    },
    {
      name: "variant",
      type: '"default" | "terminal" | "elevated" | "minimal"',
      defaultValue: '"default"',
      description: "视觉风格：浅色编辑卡、曜石黑终端、双层浮雕画框或极简命令条。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "—",
      description: "顶栏标题，如接口路径；当前语言提供 filename 时优先显示 filename。",
    },
    {
      name: "badge",
      type: "string",
      defaultValue: "—",
      description: "标题前的状态徽章，如 GET / POST / CLI。",
    },
    {
      name: "showWindowBar",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示顶部窗口装饰点；minimal 变体默认隐藏。",
    },
    {
      name: "showLineNumbers",
      type: "boolean",
      defaultValue: "false",
      description: "是否在代码左侧渲染独立行号槽（不会污染复制内容与文本选中）。",
    },
    {
      name: "highlightParameters",
      type: "boolean",
      defaultValue: "true",
      description: "高亮代码中由参数代入的片段，并在聚焦对应参数输入框时加深聚焦色。",
    },
    {
      name: "language",
      type: "string",
      defaultValue: "—",
      description: "受控的当前语言标识。",
    },
    {
      name: "defaultLanguage",
      type: "string",
      defaultValue: "snippets[0].language",
      description: "非受控的初始语言标识。",
    },
    {
      name: "values",
      type: "Record<string, string>",
      defaultValue: "—",
      description: "受控的参数值（参数名 → 值）。",
    },
    {
      name: "defaultValues",
      type: "Record<string, string>",
      defaultValue: "各参数 defaultValue",
      description: "非受控的初始参数值，未提供的参数取 defaultValue。",
    },
    {
      name: "wrapLines",
      type: "boolean",
      defaultValue: "—",
      description: "受控的自动换行状态。",
    },
    {
      name: "defaultWrapLines",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始自动换行状态。",
    },
    {
      name: "allowWrapToggle",
      type: "boolean",
      defaultValue: "false",
      description: "是否在顶栏提供自动换行切换按钮。",
    },
    {
      name: "labels",
      type: "Partial<CodeSnippetDeckLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖复制、换行切换、参数面板标题、重置与代码区域名称等内部文案。",
    },
    {
      name: "onLanguageChange",
      type: "(language: string) => void",
      defaultValue: "—",
      description: "切换语言页签时触发。",
    },
    {
      name: "onValuesChange",
      type: "(values: Record<string, string>) => void",
      defaultValue: "—",
      description: "编辑参数、点选预设或重置后触发，回传完整参数值。",
    },
    {
      name: "onWrapLinesChange",
      type: "(wrapLines: boolean) => void",
      defaultValue: "—",
      description: "切换自动换行时触发。",
    },
    {
      name: "onCopy",
      type: "(code: string, language: string) => void",
      defaultValue: "—",
      description: "代码成功写入剪贴板后触发。",
    },
  ],
  accessibility: [
    "语言切换页签支持完整的方向键导航与标准 tablist 无障碍语义。",
    "代码区域可键盘聚焦并带具名 aria-label，复制按钮、换行开关与重置按钮的无障碍名称均可经 labels 本地化。",
    "所有参数输入框都有显式关联标签，支持键盘聚焦并联动高亮代码中的对应片段。",
    "行号槽标注 aria-hidden，复制内容与屏幕阅读器均不受行号干扰，复制结果通过状态区域播报。",
  ],
};
