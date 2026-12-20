/**
 * CostWaterfall 的类型定义：数据模型、文案、受控状态与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type CostMode = "cost" | "tokens";
export type CostStepKind = "llm" | "tool" | "agent";
export type CostWaterfallRunStatus = "running" | "done" | "failed";

export interface CostStep {
  id: string;
  name: string;
  kind: CostStepKind;
  status: CostWaterfallRunStatus;
  model?: string;
  detail?: string;
  icon?: ReactNode;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  duration?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: CostStep[];
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口转换 */
export interface CostWaterfallData {
  /** 按运行顺序排列的步骤树 */
  steps: CostStep[];
  /** 可选任务说明 */
  task?: string;
  /** 覆盖整次运行状态；省略时按步骤状态推导 */
  runStatus?: CostWaterfallRunStatus;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CostWaterfallLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 计量切换分组的无障碍名称 */
  measureAria: string;
  /** 费用模式按钮文案 */
  modeCost: string;
  /** Token 模式按钮文案 */
  modeTokens: string;
  /** 运行中状态徽章文案 */
  runRunning: string;
  /** 已完成状态徽章文案 */
  runDone: string;
  /** 失败状态徽章文案 */
  runFailed: string;
  /** 总费用指标标题 */
  totalCost: string;
  /** 总 Token 指标标题 */
  totalTokens: string;
  /** 输入输出 Token 拆解文案 */
  tokensBreakdown: (input: string, output: string) => string;
  /** 最高开销指标标题 */
  mostExpensive: string;
  /** 列表头：步骤 */
  colStep: string;
  /** 列表头：输入 Token */
  colIn: string;
  /** 列表头：输出 Token */
  colOut: string;
  /** 列表头：费用 */
  colCost: string;
  /** 列表头：Tokens */
  colTokens: string;
  /** 列表头：耗时 */
  colTime: string;
  /** 最贵步骤角标 */
  topBadge: string;
  /** 步骤类型读屏名称 */
  kindLlm: string;
  kindTool: string;
  kindAgent: string;
  /** 详情区标题（按步骤类型） */
  detailLlmInput: string;
  detailLlmOutput: string;
  detailToolInput: string;
  detailToolOutput: string;
  detailAgentInput: string;
  detailAgentOutput: string;
  /** 单行读屏摘要 */
  rowSummary: (kind: string, status: string, cost: string, tokens: string) => string;
  /** 缺失值占位符 */
  emptyValue: string;
}

export interface CostWaterfallBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 面板标题，省略时取 labels.title */
  title?: ReactNode;
  /** 覆盖任务说明（缺省时取 data.task） */
  task?: ReactNode;
  /** 覆盖整次运行状态（缺省时取 data.runStatus 或按步骤推导） */
  runStatus?: CostWaterfallRunStatus;
  /** 受控计量维度 */
  mode?: CostMode;
  /** 非受控初始计量维度，默认 "cost" */
  defaultMode?: CostMode;
  /** 计量维度切换回调 */
  onModeChange?: (mode: CostMode) => void;
  /** 受控折叠步骤 ID 列表 */
  collapsed?: string[];
  /** 非受控初始折叠步骤 ID 列表 */
  defaultCollapsed?: string[];
  /** 折叠列表变化回调 */
  onCollapsedChange?: (ids: string[]) => void;
  /** 受控展开详情的步骤 ID */
  openId?: string | null;
  /** 非受控初始展开详情的步骤 ID */
  defaultOpenId?: string | null;
  /** 详情展开/收起回调 */
  onOpenChange?: (id: string | null, step?: CostStep) => void;
  /** 步骤滚动区最大高度（px） */
  maxHeight?: number;
  /** 覆盖费用数值格式化 */
  formatValue?: (amount: number) => string;
  /** 覆盖 Token 数值格式化 */
  formatTokens?: (tokens: number) => string;
  /** 覆盖耗时格式化（入参毫秒） */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<CostWaterfallLabels>;
}

export type CostWaterfallProps<TSource = CostWaterfallData> = CostWaterfallBaseProps &
  DataSourceProps<CostWaterfallData, TSource>;
