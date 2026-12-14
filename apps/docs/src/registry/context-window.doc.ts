import { ContextWindowBasic } from "@/demos/context-window/basic";
import type { ComponentDoc } from "./registry.types";

export const CONTEXT_WINDOW_DOC: ComponentDoc = {
  slug: "context-window",
  name: "Context Window",
  description:
    "用方格显示系统提示、工具、文件和对话各占多少上下文。展开文件逐个移除，或压缩对话腾出空间。",
  category: "ai",
  registryName: "context-window",
  dependencies: ["lucide-react"],
  usage: `import { ContextWindow } from "@/components/ui/context-window";

export function SessionContext() {
  return (
    <ContextWindow
      limit={200_000}
      model="claude-sonnet-5-5"
      parts={[
        { id: "system", label: "系统提示", tokens: 4200, locked: true },
        { id: "tools", label: "工具", tokens: 12800 },
        { id: "files", label: "文件", items: [
          { id: "schema", label: "schema.prisma", tokens: 9400 },
          { id: "billing", label: "billing.ts", tokens: 21300 },
        ] },
        { id: "chat", label: "对话", tokens: 108600, compact: true },
      ]}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "查看占用与释放空间",
      description:
        "示例自动演示移除文件和压缩对话。鼠标移入或键盘聚焦即可接管。展开 Files 可移除单个文件，Compact 将对话压缩至原长度的 28%，New chat 恢复初始会话。",
      file: "context-window/basic.tsx",
      Demo: ContextWindowBasic,
    },
  ],
  api: [
    {
      name: "parts",
      type: "ContextPart[]",
      defaultValue: "必填",
      description:
        "按顺序填入格子的分类，每项提供唯一 id、label 和 tokens 或 items，color 可覆盖分类颜色。",
    },
    {
      name: "parts[].items",
      type: "ContextWindowItem[]",
      defaultValue: "—",
      description: "明细项含 id、label 和 tokens。提供后按明细合计该分类的占用量。",
    },
    {
      name: "parts[].locked",
      type: "boolean",
      defaultValue: "false",
      description: "锁定分类，避免移除必要内容。",
    },
    {
      name: "parts[].compact",
      type: "boolean | number",
      defaultValue: "false",
      description: "启用压缩。true 在本地保留原用量的 28%，也可直接传入保留比例。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "必填",
      description: "上下文容量，单位为 token。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "Context window",
      description: "面板标题，也是读屏分组名称。",
    },
    {
      name: "model / modelIcon",
      type: "string / ReactNode",
      defaultValue: "—",
      description: "右上角的模型名称和标记。",
    },
    {
      name: "expanded / onExpandedChange",
      type: "string[] / (ids: string[]) => void",
      defaultValue: "—",
      description: "控制展开的分类 ID，在展开或收起时获取新列表。",
    },
    {
      name: "compacting",
      type: "string",
      defaultValue: "—",
      description: "由外部控制正在压缩的分类 ID，完成后清空并更新 parts。",
    },
    {
      name: "onRemoveItem",
      type: "(partId: string, itemId: string) => void",
      defaultValue: "—",
      description: "传入时由调用方从 parts 中移除明细。省略时由组件记录移除结果。",
    },
    {
      name: "onCompact",
      type: "(partId: string) => void | Promise<void>",
      defaultValue: "—",
      description: "接入实际压缩请求，等待期间显示处理状态。调用方通过 parts 返回新的用量。",
    },
    {
      name: "action",
      type: "{ label: string; onClick: () => void }",
      defaultValue: "—",
      description: "底部操作，例如新建会话。",
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "0.8",
      description: "开始提示剩余容量的用量比例，达到 95% 后显示已满状态。",
    },
    {
      name: "cells / columns",
      type: "number / number",
      defaultValue: "216 / 36",
      description: "格子总数和每行列数，窄屏自动减少列数。",
    },
  ],
  accessibility: [
    "读屏软件直接读取总用量、容量与百分比，跳过装饰方格和滚动数字。",
    "Tab 访问文件分组、移除按钮、压缩和底部操作。Enter 或空格激活，折叠时跳过隐藏文件。",
    "底部状态区播报压缩进度和节省用量，减少动态效果时关闭扫光。",
  ],
};
