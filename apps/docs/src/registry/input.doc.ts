/**
 * Input 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { InputBasic } from "@/demos/input/basic";
import type { ComponentDoc } from "./registry.types";

export const INPUT_DOC: ComponentDoc = {
  slug: "input",
  name: "Input",
  description: "单行文本输入框。自动接入字段标签、描述、校验与禁用状态。",
  category: "forms",
  registryName: "input",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Input } from "@/components/ui/input";

export function Demo() {
  return <Input type="email" placeholder="you@example.com" aria-label="邮箱" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "input-basic",
      name: "基本用法",
      description: "输入一个单行文本值，支持原生 type、占位文本和禁用状态。",
      file: "input/basic.tsx",
      Demo: InputBasic,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "filled" | "ghost"',
      defaultValue: '"default"',
      description: "表面质感。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "高度、内边距与字号。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "pill"',
      defaultValue: '"md"',
      description: "圆角。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "值变化时接收最新字符串。",
    },
  ],
  accessibility: [
    "放进 Field 时会自动关联标签、描述与错误。",
    "键盘输入、拼写检查与表单提交沿用原生 input 行为。",
  ],
};
