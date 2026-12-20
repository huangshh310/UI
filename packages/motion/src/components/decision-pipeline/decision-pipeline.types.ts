import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type PipeStepKind = string;
export type PipeStepStatus = "waiting" | "working" | "done" | "skipped";
export interface PipeStep {
  id: string;
  kind: PipeStepKind;
  label: string;
  ask?: string;
}
export interface PipeResult {
  value: string;
  score?: number;
  wire?: string;
  ask?: string;
  missing?: boolean;
  ms: number;
  cost: number;
}
export interface PipeSource {
  name: string;
  logo?: ReactNode;
}
export interface PipeAction {
  label: string;
  via?: string;
  logo?: ReactNode;
  status: string;
  person?: string | boolean;
}
export interface PipeRun {
  id: string;
  title: string;
  source?: PipeSource;
  text?: string;
  results: Record<string, PipeResult>;
  action: PipeAction;
}

/** 组件数据模型：流水线步骤与逐条请求的运行结果 */
export interface DecisionPipelineData {
  steps: readonly PipeStep[];
  runs: readonly PipeRun[];
}

/** 最终动作节点在 expandedStage 中使用的标识 */
export type PipeActionStageId = "action";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionPipelineLabels extends DataStateLabels {
  /** 步骤类型的副标题，未登记的类型直接显示 kind */
  kinds: Readonly<Record<string, string>>;
  statuses: Readonly<Record<PipeStepStatus, string>>;
  request: string;
  input: string;
  inputWire: string;
  received: string;
  passedOn: string;
  skipped: string;
  notInInput: string;
  result: string;
  asks: string;
  calls: string;
  answer: string;
  working: string;
  play: string;
  pause: string;
  previous: string;
  next: string;
  position: (index: number, total: number) => string;
  summary: (calls: number, duration: string, cost: string) => string;
  outcome: (title: string, action: string, status: string) => string;
}

export interface DecisionPipelineBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 是否自动逐步播放；减少动态效果时直接展示完成状态 */
  autoPlay?: boolean;
  /** 受控的当前请求索引 */
  activeIndex?: number;
  /** 非受控的初始请求索引 */
  defaultActiveIndex?: number;
  /** 切换请求（手动或自动轮播）时触发 */
  onActiveIndexChange?: (index: number, run: PipeRun) => void;
  /** 受控的展开阶段：步骤 id 或 "action"，null 表示全部收起 */
  expandedStage?: string | null;
  /** 非受控的初始展开阶段 */
  defaultExpandedStage?: string | null;
  /** 展开或收起阶段详情时触发 */
  onExpandedStageChange?: (stage: string | null) => void;
  /** 覆盖耗时格式 */
  formatDuration?: (ms: number) => string;
  /** 覆盖费用格式 */
  formatValue?: (cost: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionPipelineLabels>;
}

export type DecisionPipelineProps<TSource = DecisionPipelineData> = DecisionPipelineBaseProps &
  DataSourceProps<DecisionPipelineData, TSource>;
