/**
 * CodeBlock 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const CODE_BLOCK_DOC: ComponentDoc = {
  slug: "code-block",
  name: "Code Block",
  description:
    "零第三方高亮依赖的工作室代码展示原语：支持文件名头栏、语言徽章、行号、高亮行与 Diff 行标注、一键复制反馈与长代码折叠。",
  category: "display",
  registryName: "code-block",
  usage: `import { CodeBlock } from "@/components/ui/code-block";

export function Demo() {
  return (
    <CodeBlock
      filename="app.tsx"
      language="tsx"
      highlightLines={[2]}
      onCopy={(code) => console.info("已复制", code.length, "个字符")}
      labels={{ copy: "Copy", copied: "Copied" }}
      code={'import { Button } from "@matt-ui/ui";\\nexport const App = () => <Button>发布</Button>;'}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "文件名头栏与关键行高亮",
      description: "线性分词语法着色、行号对齐、关键行高亮与右上角一键复制状态反馈。",
      file: "code-block/basic.tsx",
    },
    {
      slug: "diff",
      name: "增量 Diff 行标注",
      description: "通过 addedLines / removedLines 直观标记新增与移除行，双主题高对比度可读。",
      file: "code-block/diff.tsx",
      directory: false,
    },
    {
      slug: "collapsible",
      name: "长代码自动折叠展开",
      description: "设置 maxVisibleLines 默认折叠长片段，底部一键展开全部代码。",
      file: "code-block/collapsible.tsx",
      directory: false,
    },
    {
      slug: "minimal",
      name: "无行号极简命令行块",
      description: '组合 variant="minimal" 与 showLineNumbers={false} 呈现终端安装命令。',
      file: "code-block/minimal.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "code",
      type: "string",
      defaultValue: "必填",
      description: "待展示的代码文本。",
    },
    {
      name: "filename",
      type: "string",
      defaultValue: "—",
      description: "头栏文件名或命令栏标题。",
    },
    {
      name: "language",
      type: "string",
      defaultValue: "—",
      description: "语言徽章文字。",
    },
    {
      name: "variant",
      type: '"default" | "elevated" | "minimal"',
      defaultValue: '"default"',
      description: "视觉表面层级。",
    },
    {
      name: "showLineNumbers",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示行号。",
    },
    {
      name: "copyable",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示复制按钮。",
    },
    {
      name: "highlightLines",
      type: "number[]",
      defaultValue: "—",
      description: "高亮行号（1-based）。",
    },
    {
      name: "addedLines",
      type: "number[]",
      defaultValue: "—",
      description: "新增 Diff 行号（1-based）。",
    },
    {
      name: "removedLines",
      type: "number[]",
      defaultValue: "—",
      description: "删除 Diff 行号（1-based）。",
    },
    {
      name: "maxVisibleLines",
      type: "number",
      defaultValue: "—",
      description: "超过该行数时折叠并显示展开按钮。",
    },
    {
      name: "expanded",
      type: "boolean",
      defaultValue: "—",
      description: "受控的长代码展开状态。",
    },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始展开状态。",
    },
    {
      name: "headerActions",
      type: "ReactNode",
      defaultValue: "—",
      description: "头栏右侧扩展操作槽。",
    },
    {
      name: "labels",
      type: "Partial<CodeBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖复制、已复制、展开、收起与代码区域名称等内部文案。",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      defaultValue: "—",
      description: "展开状态变化时触发。",
    },
    {
      name: "onCopy",
      type: "(code: string) => void",
      defaultValue: "—",
      description: "代码成功写入剪贴板后触发；写入失败时不触发也不显示成功反馈。",
    },
  ],
  accessibility: [
    "横向滚动代码区支持 tabIndex=0 键盘聚焦与方向键横向卷动，并提供具名 aria-label。",
    "所有语法 Token 均使用双主题 WCAG AA 达标语义色，避免低对比度灰字。",
    "折叠栏按钮同步 aria-expanded，复制按钮的无障碍名称随复制状态切换，均可经 labels 本地化。",
  ],
};
