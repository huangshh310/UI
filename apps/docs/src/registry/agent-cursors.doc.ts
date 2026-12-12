import { AgentCursorsBasic } from "@/demos/agent-cursors/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_CURSORS_DOC: ComponentDoc = {
  slug: "agent-cursors",
  name: "Agent Cursors",
  description:
    "在文档或表格里跟随智能体的光标，查看选区和逐字写出的修改建议。你可以逐条审阅、全部接受，或在原文旁回复评论。",
  category: "ai",
  registryName: "agent-cursors",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `"use client";

import { useState } from "react";
import {
  AgentCursors, acceptSuggestion, type DocBlock, type DocSuggestion,
} from "@/components/ui/agent-cursors";

export function Demo() {
  const [doc, setDoc] = useState<{ blocks: DocBlock[]; suggestions: DocSuggestion[] }>({
    blocks: [{ id: "intro", text: "下周五，旅行相册开放内测。" }],
    suggestions: [
      { id: "date", agent: "writer", block: "intro", at: 0, remove: 3, insert: "6 月 18 日" },
    ],
  });
  return (
    <AgentCursors
      title="发布简报"
      agents={[{ id: "writer", name: "文案" }]}
      blocks={doc.blocks}
      suggestions={doc.suggestions}
      cursors={{ writer: { block: "intro", at: 4, doing: "核对日期" } }}
      onAccept={({ id }) => setDoc((d) => acceptSuggestion(d.blocks, d.suggestions, id))}
      onReject={({ id }) => setDoc((d) => ({
        ...d, suggestions: d.suggestions.filter((s) => s.id !== id),
      }))}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "协作审阅发布简报与排期",
      description:
        "点击头像跟随文案、设计、研发或评审。打开行内建议可接受或拒绝，也可全部接受。打开评论可回复或解决。文档与表格分别保留进度，输入期间接受会写入完整建议。",
      file: "agent-cursors/basic.tsx",
      Demo: AgentCursorsBasic,
    },
  ],
  api: [
    {
      name: "title",
      type: "string",
      defaultValue: "未命名",
      description: "工具栏中的文件名。正文标题由 kind 为 title 的内容块提供。",
    },
    {
      name: "agents",
      type: "readonly CursorAgent[]",
      defaultValue: "必填",
      description:
        "每位智能体提供唯一 id 和名称 name，可设置头像 avatar、标识色 color、跟随时的底色 tint 和累计费用 cost。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description: "统一格式化智能体的费用和工具栏中的总费用。",
    },
    {
      name: "blocks",
      type: "readonly DocBlock[]",
      defaultValue: "必填",
      description: "按阅读顺序排列的内容块。每块提供唯一 id，文字写在 text 中。",
    },
    {
      name: "DocBlock.kind",
      type: '"title" | "heading" | "paragraph" | "item" | "code" | "image" | "table"',
      defaultValue: '"paragraph"',
      description: "依次为标题、小标题、段落、列表项、代码、图片和表格。连续的列表项组成一组。",
    },
    {
      name: "DocBlock.src / alt / width / ratio / float / loading",
      type: 'string / string / number / number / "left" | "right" / boolean',
      defaultValue: "省略",
      description:
        "图片地址、替代文本、占内容宽度的比例（0–1）、宽高比、浮动方向和加载状态。浮动时后续文字在图旁排版，text 作为图注。",
    },
    {
      name: "DocBlock.rows / tone",
      type: 'readonly (readonly DocBlock[])[] / "success" | "warning" | "info" | "neutral" | "destructive"',
      defaultValue: "省略",
      description:
        "表格的第一行为表头。每个单元格有独立 id，可定位光标和建议；设置 tone 后单元格文字显示为状态标签。",
    },
    {
      name: "cursors",
      type: "Readonly<Record<string, AgentCursor | null>>",
      defaultValue: "必填",
      description:
        "以智能体 id 为键，值为光标位置。持续更新目标即可，组件负责移动过渡。省略某位智能体的键或传 null 可隐藏其光标。",
    },
    {
      name: "AgentCursor.block / at / select / in",
      type: "string / number / number / string",
      defaultValue: "block 必填",
      description:
        "block 指向内容块或单元格。at 是从 0 开始的 UTF-16 偏移，select 是从此处选中的长度。in 为建议 id 时，at 相对于新增文字。",
    },
    {
      name: "AgentCursor.point / doing / typing",
      type: '"center" | "top-left" | "top-right" | "bottom-left" | "bottom-right" / string / boolean',
      defaultValue: "省略",
      description: "指向图片中心或四角。doing 说明当前动作，typing 标识正在输入。",
    },
    {
      name: "suggestions",
      type: "readonly DocSuggestion[]",
      defaultValue: "[]",
      description:
        "每条建议提供 id、作者 agent、目标 block 和原文偏移 at。remove 是删除长度，insert 是新增文字，note 说明修改理由。逐字输入时保持 id 不变并更新 insert。",
    },
    {
      name: "onAccept / onReject",
      type: "(suggestion: DocSuggestion) => void",
      defaultValue: "省略",
      description: "接受时将修改写入正文并更新待审建议；拒绝时仅移除该条建议。",
    },
    {
      name: "onAcceptAll",
      type: "() => void",
      defaultValue: "省略",
      description: "有多条建议时提供全部接受操作。逐条应用时，下一次应使用上一次返回的内容和建议。",
    },
    {
      name: "acceptSuggestion",
      type: "(blocks: readonly DocBlock[], suggestions: readonly DocSuggestion[], id: string) => { blocks: DocBlock[]; suggestions: DocSuggestion[] }",
      defaultValue: "导出函数",
      description: "应用指定建议，返回更新后的内容块与剩余建议，同时调整同一块中后续建议的偏移。",
    },
    {
      name: "comments",
      type: "readonly DocComment[]",
      defaultValue: "[]",
      description:
        "每条评论提供 id、作者 agent、目标 block 和正文 text。用 at 锚定字符，或用 x（0–1）和 y 设置横向比例和纵向偏移。open 可在输入时展开评论。",
    },
    {
      name: "onReply",
      type: "(comment: DocComment, text: string) => void",
      defaultValue: "省略",
      description: "提供后可在评论中输入回复。调用方保存并展示回复内容。",
    },
    {
      name: "onResolveComment",
      type: "(comment: DocComment) => void",
      defaultValue: "省略",
      description: "解决评论时触发。从 comments 中移除对应记录即可收起标记。",
    },
    {
      name: "following / onFollowingChange",
      type: "string | null / (id: string | null) => void",
      defaultValue: "非受控",
      description: "跟随的智能体 id。再次选择同一头像取消跟随，此时回调收到 null。",
    },
    {
      name: "tabs / tab / onTabChange",
      type: "readonly { id: string; label: string }[] / string / (id: string) => void",
      defaultValue: "省略",
      description: "页签列表、当前页签 id 和切换回调。切换时同步传入对应的内容、光标、建议和评论。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "自适应",
      description: "以像素指定协作区域的高度。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "按 Tab 聚焦头像，按 Enter 或空格切换跟随状态。头像的按下状态表示当前跟随对象。",
    "用 Tab 聚焦行内建议，在审阅窗口选择接受或拒绝，按 Esc 关闭窗口。",
    "为图片提供描述内容的 alt，为状态标签提供明确文字，避免只靠颜色区分状态。",
    "开启减弱动态效果后，示例跳过输入过程，直接提供完整建议和可回复、可解决的评论。",
  ],
};
