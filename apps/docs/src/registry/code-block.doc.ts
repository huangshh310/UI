/**
 * CodeBlock 的文档数据。
 */
import CodeBlockBasicDemo from "@/demos/code-block/basic";
import CodeBlockCollapsibleDemo from "@/demos/code-block/collapsible";
import CodeBlockDiffDemo from "@/demos/code-block/diff";
import CodeBlockMinimalDemo from "@/demos/code-block/minimal";
import type { ComponentDoc } from "./registry.types";

export const CODE_BLOCK_DOC: ComponentDoc = {
  slug: "code-block",
  name: "Code Block",
  description:
    "零第三方高亮依赖的工作室代码展示原语：支持文件名头栏、语言徽章、行号、高亮行与 Diff 行标注、一键复制反馈与长代码折叠。",
  category: "display",
  registryName: "code-block",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import { CodeBlock } from "@/components/ui/code-block";

export function Demo() {
  return (
    <CodeBlock
      filename="app.tsx"
      language="tsx"
      highlightLines={[2]}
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
      Demo: CodeBlockBasicDemo,
    },
    {
      slug: "diff",
      name: "增量 Diff 行标注",
      description: "通过 addedLines / removedLines 直观标记新增与移除行，双主题高对比度可读。",
      file: "code-block/diff.tsx",
      Demo: CodeBlockDiffDemo,
      directory: false,
    },
    {
      slug: "collapsible",
      name: "长代码自动折叠展开",
      description: "设置 maxVisibleLines 默认折叠长片段，底部一键展开全部代码。",
      file: "code-block/collapsible.tsx",
      Demo: CodeBlockCollapsibleDemo,
      directory: false,
    },
    {
      slug: "minimal",
      name: "无行号极简命令行块",
      description: '组合 variant="minimal" 与 showLineNumbers={false} 呈现终端安装命令。',
      file: "code-block/minimal.tsx",
      Demo: CodeBlockMinimalDemo,
      directory: false,
    },
  ],
  api: [
    { name: "code", type: "string", defaultValue: "必填", description: "待展示的代码文本" },
    {
      name: "filename / language",
      type: "string / string",
      defaultValue: "—",
      description: "页头展示的文件名与语言徽章",
    },
    {
      name: "variant / showLineNumbers / copyable",
      type: '"default" | "elevated" | "minimal" / boolean / boolean',
      defaultValue: '"default" / true / true',
      description: "外观层级、行号显示与一键复制按钮开关",
    },
    {
      name: "highlightLines / addedLines / removedLines",
      type: "number[]",
      defaultValue: "—",
      description: "1-based 高亮行与 Diff 增删行号数组",
    },
    {
      name: "maxVisibleLines",
      type: "number",
      defaultValue: "—",
      description: "超过该行数时自动折叠并展示展开按钮",
    },
  ],
  accessibility: [
    "横向滚动代码区支持 tabIndex=0 键盘聚焦与方向键横向卷动，并提供具名 aria-label。",
    "所有语法 Token 均使用双主题 WCAG AA 达标语义色，避免低对比度灰字。",
  ],
};
