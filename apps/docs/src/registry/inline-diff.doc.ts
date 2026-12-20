import type { ComponentDoc } from "./registry.types";

export const INLINE_DIFF_DOC: ComponentDoc = {
  slug: "inline-diff",
  name: "Inline Diff",
  description:
    "在原段落内审阅改写建议。可逐条采纳、拒绝或一次处理剩余建议，草稿保留尚未决定的原文；审阅决定可受控，文案可经 labels 覆盖，支持禁用、只读与错误提示。",
  category: "ai",
  registryName: "inline-diff",
  usage: `"use client";

import { useState } from "react";
import { InlineDiff, type InlineDiffChoice } from "@/components/ui/inline-diff";

export function RewriteReview({ original, suggested, onSave }: {
  original: string;
  suggested: string;
  onSave: (text: string) => void;
}) {
  const [choices, setChoices] = useState<InlineDiffChoice[]>([]);
  return (
    <InlineDiff
      label="精简会议通知"
      original={original}
      suggested={suggested}
      choices={choices}
      onChoicesChange={setChoices}
      onDone={onSave}
      labels={{ acceptAll: "全部接受" }}
    />
  );
}`,
  createdAt: "2026-12-17",
  specimens: [
    {
      slug: "basic",
      name: "精简发布通知",
      description:
        "悬停、点按或聚焦标记的文字以审阅修改；全部处理完时 onDone 回传结果，可撤销最后一次操作。",
      file: "inline-diff/basic.tsx",
    },
    {
      slug: "controls",
      name: "受控决定、外部操作与草稿",
      description:
        "choices / onChoicesChange 受控审阅决定；调用组件句柄处理首条建议、逐步撤销或恢复原稿。",
      file: "inline-diff/controls.tsx",
    },
    {
      slug: "states",
      name: "只读、禁用、错误与英文文案",
      description:
        "readOnly 与 disabled 不提供审阅入口，error 以 role=alert 播报；labels 整体替换为英文文案。",
      file: "inline-diff/states.tsx",
      directory: false,
    },
    {
      slug: "segments",
      name: "指定修改边界",
      description: "用预先分好的删除、替换和插入片段保留作者意图，经典样式将操作栏放在正文上方。",
      file: "inline-diff/segments.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "original",
      type: "string",
      defaultValue: '""',
      description: "原文。与 suggested 一起经 diffWords 按词对齐并合并相邻修改。",
    },
    {
      name: "suggested",
      type: "string",
      defaultValue: '""',
      description: "改写后的文本。",
    },
    {
      name: "changes",
      type: "readonly DiffSegment[]",
      defaultValue: "—",
      description:
        '优先使用分段数据。相同段为 { type: "equal", text }，修改段为 { type: "change", remove, insert }。',
    },
    {
      name: "choices",
      type: "readonly InlineDiffChoice[]",
      defaultValue: "—",
      description: '受控的审阅决定，按建议顺序为 "accepted" | "rejected" | null。',
    },
    {
      name: "defaultChoices",
      type: "readonly InlineDiffChoice[]",
      defaultValue: "全部待审",
      description: "非受控的初始审阅决定。",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "—",
      description: "显示在正文上方的修改来源或要求，同时作为审阅组的可访问名称。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择底部或顶部操作栏。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用审阅：建议以静态标记展示，不渲染操作栏，句柄命令不生效。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读展示建议，不提供审阅操作。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误提示，显示在正文下方并以 role=alert 播报。",
    },
    {
      name: "labels",
      type: "Partial<InlineDiffLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖操作按钮、建议的可访问名称、键盘提示与读屏播报文案。",
    },
    {
      name: "ref",
      type: "Ref<InlineDiffHandle>",
      defaultValue: "—",
      description:
        "按从 0 开始的建议编号调用 highlight、accept、reject。传入 null 取消高亮。另提供 acceptAll、rejectAll、undo 和 reset。",
    },
    {
      name: "onChoicesChange",
      type: "(choices: InlineDiffChoice[]) => void",
      defaultValue: "—",
      description: "采纳、拒绝、撤销或重置后回传全部审阅决定。",
    },
    {
      name: "onChange",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "每次决定、撤销或重置时返回当前草稿。",
    },
    {
      name: "onDone",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "最后一条建议处理完毕时返回完整结果。",
    },
  ],
  accessibility: [
    "根节点为 role=group，以 label 命名；error 经 aria-describedby 关联并以 role=alert 播报，disabled 时标记 aria-disabled。",
    "Tab 和 Shift+Tab 在待审建议间移动。按 Y 或 Enter 采纳，按 N 或 Backspace 拒绝，按 Esc 退出。",
    "删除线与 del、ins 标签区分删除和插入。每次操作播报剩余数量，完成后焦点移至撤销按钮；全部文案可经 labels 本地化。",
    "窄屏自动隐藏导航箭头，触屏放大操作按钮。启用减少动态效果后立即显示结果。",
  ],
};
