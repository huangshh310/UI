/**
 * ToolCallLine 的类型定义：transcript 单行「动词+宾语」与汇总行的数据形态。
 */
import type { ComponentProps, ComponentType } from "react";

/** 内置动词键：覆盖 agent transcript 中最常见的工具动作类别 */
export type ToolCallVerb = "run" | "search" | "read" | "write" | "edit" | "think" | "other";

/** 工具调用的生命周期状态 */
export type ToolCallLineStatus = "running" | "done" | "error";

/** 文案语言：动词时态表与汇总句式按语言切换 */
export type ToolCallLocale = "en" | "zh";

/** 一个 lucide 风格图标的组件形态 */
export type ToolCallIcon = ComponentType<{ className?: string; strokeWidth?: number }>;

/** ToolCallLine 内部生成的文案；省略时按 locale 取内置时态表 */
export interface ToolCallLineLabels {
  /** 动词键与状态 → 行首动词文案（如 Running / Ran / Failed to run） */
  verb: (verb: ToolCallVerb, status: ToolCallLineStatus) => string;
}

/** ToolCallLineGroup 内部生成的文案；省略时按 locale 取内置汇总句式 */
export interface ToolCallLineGroupLabels {
  /** 连续调用 → 汇总文本（如 Ran 2 commands, Edited 1 file） */
  summary: (items: readonly ToolCallSummaryItem[]) => string;
}

export interface ToolCallLineProps extends Omit<ComponentProps<"div">, "children"> {
  /** 动作动词键，决定时态文案与默认图标 */
  verb: ToolCallVerb;
  /** 动作宾语（命令、文件路径、检索目标等），省略时只渲染动词 */
  object?: string;
  /** 生命周期状态：进行时态承载 running，过去时态承载 done/error */
  status: ToolCallLineStatus;
  /** 行尾静态 meta 文本（如耗时、文件数）；与计时共存时追加在计时之后 */
  meta?: string;
  /** 覆盖默认动词图标；error 状态的错误图标优先于一切 */
  icon?: ToolCallIcon;
  /** running 计时的起点毫秒时间戳；传入后行尾渲染秒级走字计时（直写 DOM 不重渲染） */
  startedAt?: number;
  /** 文案语言，默认 en */
  locale?: ToolCallLocale;
  /** 覆盖内置动词时态文案，优先于 locale */
  labels?: Partial<ToolCallLineLabels>;
}

/** 参与汇总折叠的一条调用记录（与 ToolCallLine 的数据字段同构） */
export interface ToolCallSummaryItem {
  verb: ToolCallVerb;
  object?: string;
  status: ToolCallLineStatus;
}

/** summarizeToolCalls 的产出：可直接渲染的汇总文本与状态标记 */
export interface ToolCallSummary {
  /** 汇总文本，如「Ran 2 commands, Edited 1 file (1 failed)」 */
  text: string;
  /** 条目总数 */
  total: number;
  /** 是否存在 error 条目（组行据此着 destructive 色） */
  hasError: boolean;
  /** 是否存在 running 条目（组行据此启用扫光） */
  running: boolean;
}

export interface ToolCallLineGroupProps extends Omit<ComponentProps<"div">, "children"> {
  /** 被折叠成一行汇总的连续调用记录 */
  items: ToolCallSummaryItem[];
  /** 覆盖默认图标 */
  icon?: ToolCallIcon;
  /** 文案语言，默认 en */
  locale?: ToolCallLocale;
  /** 覆盖内置汇总文案，优先于 locale */
  labels?: Partial<ToolCallLineGroupLabels>;
}
