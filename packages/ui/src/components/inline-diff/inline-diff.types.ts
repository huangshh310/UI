/**
 * InlineDiff 的类型定义：修改分段、审阅决定、文案、命令句柄与 Props。
 */
import type { ComponentProps, ReactNode, Ref } from "react";

export type DiffSegment =
  { type: "equal"; text: string } | { type: "change"; remove: string; insert: string };

/** 单条建议的审阅决定；null 表示尚未处理 */
export type InlineDiffChoice = "accepted" | "rejected" | null;

/** 外观：clean 操作栏在底部，classic 双层托盘且操作栏在顶部 */
export type InlineDiffSurface = "clean" | "classic";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface InlineDiffLabels {
  /** 被删或插入内容只有空白时的描述 */
  blank: string;
  describeDelete: (removed: string) => string;
  describeInsert: (inserted: string) => string;
  describeReplace: (removed: string, inserted: string) => string;
  /** 建议的可访问名称；index 从 0 开始 */
  suggestion: (index: number, total: number, description: string) => string;
  /** 建议的键盘操作说明 */
  keyboardHint: string;
  /** 待审数量旁的单位文字 */
  pendingCount: string;
  previous: string;
  next: string;
  acceptAll: string;
  rejectAll: string;
  allReviewed: string;
  undo: string;
  accept: string;
  reject: string;
  /** 读屏播报：单条（index 从 0 开始）或批量（index 为 null）决定 */
  announceDecision: (
    choice: "accepted" | "rejected",
    count: number,
    index: number | null,
  ) => string;
  announceUndo: string;
  announceReset: string;
  announceRemaining: (count: number) => string;
  /** 把动作与剩余摘要拼成一条播报 */
  announce: (action: string, summary: string) => string;
}

export interface InlineDiffHandle {
  highlight(index: number | null): void;
  accept(index: number): void;
  reject(index: number): void;
  acceptAll(): void;
  rejectAll(): void;
  undo(): void;
  reset(): void;
}

export interface InlineDiffProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "ref" | "onChange" | "disabled"
> {
  /** 原文；与 suggested 一起经 diffWords 生成分段 */
  original?: string;
  /** 改写后的文本 */
  suggested?: string;
  /** 预先分好的修改分段；提供时优先于 original / suggested */
  changes?: readonly DiffSegment[];
  /** 正文上方的修改来源或要求 */
  label?: ReactNode;
  surface?: InlineDiffSurface;
  /** 受控的审阅决定，按建议顺序排列 */
  choices?: readonly InlineDiffChoice[];
  /** 非受控的初始审阅决定 */
  defaultChoices?: readonly InlineDiffChoice[];
  /** 采纳、拒绝、撤销或重置后回传全部决定 */
  onChoicesChange?: (choices: InlineDiffChoice[]) => void;
  /** 禁用：不可审阅，建议与操作按钮全部不可用 */
  disabled?: boolean;
  /** 只读：展示建议但不提供审阅操作 */
  readOnly?: boolean;
  /** 错误提示，显示在正文下方并以 role="alert" 播报 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<InlineDiffLabels>;
  /** 每次决定、撤销或重置时返回当前草稿 */
  onChange?: (text: string) => void;
  /** 最后一条建议处理完毕时返回完整结果 */
  onDone?: (text: string) => void;
  ref?: Ref<InlineDiffHandle>;
}
