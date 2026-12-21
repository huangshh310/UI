import type { ComponentProps, Ref } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type HunkDiffLineKind = "ctx" | "add" | "del";

/** 单行差异元组：[行类别, 源码文本] */
export type HunkDiffLine = readonly [HunkDiffLineKind, string];

export interface HunkDiffItem {
  /** 变更块唯一标识 */
  id: string;
  /** 所属符号作用域（如 LIMITS、refund(order)） */
  scope: string;
  /** 原文件起始行号 */
  oldStart: number;
  /** 新文件起始行号 */
  newStart: number;
  /** 变更块内的行列表 */
  lines: readonly HunkDiffLine[];
}

export type HunkDiffVerdict = "pending" | "accepted" | "rejected";

export type HunkDiffView = "unified" | "split";

/** HunkDiffReview 数据模型：由使用者提供，或经 adapter 从自有补丁接口转换 */
export interface HunkDiffData {
  /** 变更标题 */
  title: string;
  /** 目标文件路径（含目录时自动拆分为目录 + 高亮文件名并匹配图标） */
  file: string;
  /** 按变更块组织的差异列表 */
  hunks: readonly HunkDiffItem[];
}

/** 经 handleRef 暴露的命令式审阅句柄 */
export interface HunkDiffHandle {
  next: () => void;
  prev: () => void;
  accept: () => void;
  reject: () => void;
  undo: () => void;
  toggleView: () => void;
  apply: () => void;
}

/** HunkDiffReview 内部生成的全部用户可见文案 */
export interface HunkDiffLabels extends DataStateLabels {
  /** 根容器无障碍名称 */
  region: string;
  /** 视图切换器无障碍名称 */
  viewSwitcher: string;
  /** 单栏视图标签 */
  unified: string;
  /** 分栏视图标签 */
  split: string;
  /** 行号范围格式 */
  linesRange: (start: number, end: number) => string;
  /** 单 hunk 正在流式写入 */
  writing: string;
  /** 底栏流式写入状态 */
  writingChanges: string;
  /** 接受按钮 */
  accept: string;
  /** 拒绝按钮 */
  reject: string;
  /** 撤销按钮 */
  undo: string;
  /** 已接受徽章 */
  accepted: string;
  /** 已拒绝徽章 */
  rejected: string;
  /** 底栏剩余待审统计 */
  leftToReview: (remaining: number, total: number) => string;
  /** 底栏全部决断统计 */
  verdictsSummary: (accepted: number, rejected: number) => string;
  /** 全部拒绝按钮 */
  rejectAll: string;
  /** 全部接受按钮 */
  acceptAll: string;
  /** 应用变更按钮 */
  applyChanges: (count: number) => string;
  /** 全拒时的放弃按钮 */
  discardAll: string;
  /** 已应用状态提示 */
  appliedTo: (fileName: string) => string;
  /** 打开文件按钮 */
  openFile: (fileName: string) => string;
  /** 末尾无其他变更提示 */
  noOtherChanges: (fileName: string) => string;
  /** 滚动差异区域无障碍名称 */
  scrollRegion: string;
}

export interface HunkDiffReviewBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 命令式审阅句柄，支持外部驱动切换焦点、裁决、切换视图与应用 */
  handleRef?: Ref<HunkDiffHandle>;
  /** 跨所有变更块已流式写入的总行数；省略时默认完整展示 */
  shown?: number;
  /** 中部滚动代码区的固定高度（像素），流式写入与审阅期间外框不跳动，默认 440 */
  bodyHeight?: number;
  /** 受控视图模式（unified / split） */
  view?: HunkDiffView;
  /** 非受控初始视图模式，默认 "unified" */
  defaultView?: HunkDiffView;
  /** 视图切换回调 */
  onViewChange?: (view: HunkDiffView) => void;
  /** 受控各 hunk 裁决映射 */
  verdicts?: Record<string, HunkDiffVerdict>;
  /** 非受控初始裁决映射 */
  defaultVerdicts?: Record<string, HunkDiffVerdict>;
  /** 裁决状态变化回调 */
  onVerdictsChange?: (verdicts: Record<string, HunkDiffVerdict>) => void;
  /** 受控已应用态；省略时点击 Apply 后内部切换为已应用态 */
  applied?: boolean;
  /** 点击应用变更（或全部决断后按 Enter）时触发；未提供时不渲染应用按钮 */
  onApply?: (verdicts: Record<string, HunkDiffVerdict>) => void;
  /** 已应用态下点击「打开文件」按钮时触发；未提供时不渲染该按钮 */
  onOpenFile?: (file: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<HunkDiffLabels>;
}

export type HunkDiffReviewProps<TSource = HunkDiffData> = HunkDiffReviewBaseProps &
  DataSourceProps<HunkDiffData, TSource>;
