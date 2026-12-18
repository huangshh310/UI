import { InlineDiffBasic } from "@/demos/inline-diff/basic";
import { InlineDiffControls } from "@/demos/inline-diff/controls";
import { InlineDiffSegments } from "@/demos/inline-diff/segments";
import type { ComponentDoc } from "./registry.types";

export const INLINE_DIFF_DOC: ComponentDoc = {
  slug: "inline-diff",
  name: "Inline Diff",
  description:
    "在原段落内审阅改写建议。可逐条采纳、拒绝或一次处理剩余建议，草稿保留尚未决定的原文。",
  category: "ai",
  registryName: "inline-diff",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `"use client";

import { InlineDiff } from "@/components/ui/inline-diff";

export function Demo() {
  return <InlineDiff label="精简会议通知" original="我们计划于周五举办会议。" suggested="周五开会。" onDone={text => console.log(text)} />;
}`,
  createdAt: "2026-12-17",
  specimens: [
    {
      slug: "basic",
      name: "精简发布通知",
      description: "悬停、点按或聚焦标记的文字以审阅修改。完成后可撤销最后一次操作。",
      file: "inline-diff/basic.tsx",
      Demo: InlineDiffBasic,
    },
    {
      slug: "segments",
      name: "指定修改边界",
      description: "用预先分好的删除、替换和插入片段保留作者意图，经典样式将操作栏放在正文上方。",
      file: "inline-diff/segments.tsx",
      Demo: InlineDiffSegments,
      directory: false,
    },
    {
      slug: "controls",
      name: "外部操作与草稿",
      description: "用 diffWords 生成建议，调用组件句柄处理首条建议、逐步撤销或恢复原稿。",
      file: "inline-diff/controls.tsx",
      Demo: InlineDiffControls,
      directory: false,
    },
  ],
  api: [
    {
      name: "original / suggested",
      type: "string",
      defaultValue: '""',
      description: "原文与改写文本。diffWords 按词对齐并合并相邻修改。",
    },
    {
      name: "changes",
      type: "readonly DiffSegment[]",
      defaultValue: "无",
      description:
        '优先使用分段数据。相同段为 { type: "equal", text }，修改段为 { type: "change", remove, insert }。',
    },
    {
      name: "label",
      type: "string",
      defaultValue: "无",
      description: "显示在正文上方的修改来源或要求。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择底部或顶部操作栏。",
    },
    {
      name: "onChange",
      type: "(text: string) => void",
      defaultValue: "无",
      description: "每次决定、撤销或重置时返回当前草稿。",
    },
    {
      name: "onDone",
      type: "(text: string) => void",
      defaultValue: "无",
      description: "最后一条建议处理完毕时返回完整结果。",
    },
    {
      name: "ref",
      type: "Ref<InlineDiffHandle>",
      defaultValue: "无",
      description:
        "按从 0 开始的建议编号调用 highlight、accept、reject。传入 null 取消高亮。另提供 acceptAll、rejectAll、undo 和 reset。",
    },
  ],
  accessibility: [
    "Tab 和 Shift+Tab 在待审建议间移动。按 Y 或 Enter 采纳，按 N 或 Backspace 拒绝，按 Esc 退出。",
    "删除线与 del、ins 标签区分删除和插入。每次操作播报剩余数量，完成后焦点移至撤销按钮。",
    "窄屏自动隐藏导航箭头，触屏放大操作按钮。启用减少动态效果后立即显示结果。",
  ],
};
