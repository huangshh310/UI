/**
 * DiffStat 的类型定义：行内增删统计微件、悬浮 diff 预览卡及其组合。
 */
import type { ComponentProps } from "react";

/** diff 单行类型：新增、删除或上下文 */
export type DiffLineType = "add" | "remove" | "context";

/** diff 预览中的一行 */
export interface DiffLine {
  type: DiffLineType;
  /** 行内容（不含 +/-/空格前缀，前缀由渲染层生成） */
  text: string;
}

/** 一段连续变更块；行号由 oldStart/newStart 按行类型推导 */
export interface DiffHunk {
  /** 该 hunk 在旧文件中的起始行号 */
  oldStart: number;
  /** 该 hunk 在新文件中的起始行号 */
  newStart: number;
  lines: DiffLine[];
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface DiffStatLabels {
  /** 屏幕阅读器播报的增删旁白 */
  summary: (added: number, removed: number) => string;
  /** 预览卡超出行数预算时的省略摘要 */
  more: (hidden: number) => string;
  /** 预览卡没有变更行时的提示 */
  empty: string;
}

/** 三个组件共享的格式化与文案属性 */
export interface DiffStatTextProps {
  /** 覆盖增删数字格式化，默认千分位分组 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DiffStatLabels>;
}

export interface DiffStatProps extends Omit<ComponentProps<"span">, "children">, DiffStatTextProps {
  /** 新增行数；为零时隐藏新增数字 */
  added: number;
  /** 删除行数；为零时隐藏删除数字 */
  removed: number;
  /** 尺寸档位：sm 适配列表行尾、md 适配卡片头部，默认 "sm" */
  size?: "sm" | "md";
}

export interface DiffPreviewCardProps
  extends Omit<ComponentProps<"div">, "children">, DiffStatTextProps {
  /** 变更块列表；为空时渲染无内容提示 */
  hunks: DiffHunk[];
  /** 文件名，不传时头部只显示统计 */
  fileName?: string;
  /** 正文渲染的行数预算，超出部分折叠为一行省略摘要，默认 14 */
  maxLines?: number;
}

export interface DiffStatPreviewProps
  extends Omit<ComponentProps<"span">, "children" | "onOpenChange">, DiffStatTextProps {
  /** 新增行数 */
  added: number;
  /** 删除行数 */
  removed: number;
  /** 变更块列表 */
  hunks: DiffHunk[];
  /** 文件名，展示在预览卡头部 */
  fileName?: string;
  /** 统计数字尺寸档位，默认 "sm" */
  size?: "sm" | "md";
  /** 悬停打开前的意图延迟毫秒数，默认 300 */
  delay?: number;
  /** 指针移出后的关闭宽限毫秒数，默认 300 */
  closeDelay?: number;
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控初始打开状态 */
  defaultOpen?: boolean;
  /** 开合状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 预览卡正文行数预算，默认 14 */
  maxLines?: number;
}
