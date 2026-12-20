import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type PlannedRunDays = "daily" | "weekdays" | "weekend";
export type RateLimitPlannerSurface = "clean" | "classic";
export type RateLimitMetric = "tpm" | "rpm" | "concurrency";
export type PlannedRunPriority = "high" | "normal" | "low";

export interface PlannedRun {
  id: string;
  name: string;
  start: number;
  peak: number;
  rpm?: number;
  concurrency?: number;
  rise?: number;
  halfLife?: number;
  color?: string;
  days?: PlannedRunDays;
  pool?: string;
  pinned?: boolean;
  priority?: PlannedRunPriority;
  window?: readonly [number, number];
}

export interface RateLimitCheckpoint {
  at: number;
  label: string;
}

export interface RateLimitBlackoutWindow {
  start: number;
  end: number;
  label?: string;
}

export interface RateLimitScheduleSegment {
  from: number;
  limit: number;
}

export interface RateLimitMetricBound {
  limit: number;
  buffer?: number;
}

export interface RateLimitMetricsConfig {
  tpm?: RateLimitMetricBound;
  rpm?: RateLimitMetricBound;
  concurrency?: RateLimitMetricBound;
}

export interface RateLimitPool {
  id: string;
  label: string;
  limit: number;
  buffer?: number;
  color?: string;
}

/** 组件数据模型：限流排期所需的任务列表、限额及调度约束 */
export interface RateLimitPlannerData {
  runs: readonly PlannedRun[];
  limit: number;
  buffer?: number;
  startHour?: number;
  checkpoint?: RateLimitCheckpoint;
  now?: number;
  actual?: readonly number[];
  metrics?: RateLimitMetricsConfig;
  pools?: readonly RateLimitPool[];
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  limitSchedule?: readonly RateLimitScheduleSegment[];
  costPerMillionTokens?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RateLimitPlannerLabels extends DataStateLabels {
  defaultTitle: string;
  newRunName: string;
  summaryLine: (runCount: number, totalTokens: string, baseLimit: string, unit: string) => string;
  costEstimate: (amount: string, avgUtilizationPct: number) => string;
  badgeOver: (from: string, to: string) => string;
  badgeClose: (peakPct: number) => string;
  badgeOk: (peakPct: number) => string;
  undo: string;
  spreadOut: string;
  poolGroup: string;
  metricGroup: string;
  dayGroup: string;
  scaleGroup: string;
  weekdays: string;
  weekend: string;
  overSrOnly: string;
  metricLabels: Record<RateLimitMetric, string>;
  metricUnits: Record<RateLimitMetric, string>;
  metricShortUnits: Record<RateLimitMetric, string>;
  lanesGroup: string;
  running: string;
  pinned: string;
  priorityHighShort: string;
  priorityLowShort: string;
  lockRun: (name: string) => string;
  unlockRun: (name: string) => string;
  lockTitle: string;
  unlockTitle: string;
  removeRun: (name: string) => string;
  removeTitle: string;
  editRun: (name: string) => string;
  editTitle: string;
  addRun: string;
  sliderValueText: (name: string, start: string, peak: string, unit: string) => string;
  editorDialogLabel: (name: string) => string;
  fieldName: string;
  fieldStartTime: string;
  fieldPeakRate: string;
  fieldRiseDuration: string;
  fieldHalfLife: string;
  fieldRpm: string;
  fieldConcurrency: string;
  fieldPool: string;
  fieldPriority: string;
  priorityHigh: string;
  priorityNormal: string;
  priorityLow: string;
  editorDone: string;
  nowFlag: (time: string) => string;
  peakFlag: (value: string, time: string) => string;
  blackoutShort: string;
  moveTo: (time: string) => string;
  switchPoolTo: (poolLabel: string) => string;
  verdictEmpty: string;
  verdictActualAligned: string;
  verdictActualHigher: string;
  verdictActualLower: string;
  verdictActualNote: (measured: string, trend: string) => string;
  verdictSuggestion: (name: string, overTime: string, actions: string) => string;
  verdictSuggestionJoin: string;
  verdictOverFallback: (
    actualNote: string,
    overTime: string,
    limit: string,
    unit: string,
  ) => string;
  verdictCheckpoint: (
    actualNote: string,
    peakPct: number,
    at: string,
    label: string,
    load: string,
    unit: string,
  ) => string;
  verdictSafe: (actualNote: string, peak: string, unit: string, peakPct: number) => string;
}

export interface RateLimitPlannerBaseProps
  extends Omit<ComponentProps<"section">, "title" | "defaultValue" | "children">, DataStatusProps {
  /** 受控排期任务列表（优先于 data.runs） */
  runs?: readonly PlannedRun[];
  /** 任务列表发生任何编辑、拖拽、错峰或撤销时触发 */
  onRunsChange?: (runs: PlannedRun[]) => void;
  /** 面板标题 */
  title?: ReactNode;
  /** 视觉表面预设 */
  surface?: RateLimitPlannerSurface;
  /** 覆盖默认任务色板 */
  palette?: readonly string[];
  /** 覆盖数值/速率格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部全部文案与数据状态文案 */
  labels?: Partial<RateLimitPlannerLabels>;
  /** 受控日历视角 */
  today?: "weekdays" | "weekend";
  /** 非受控初始日历视角 */
  defaultToday?: "weekdays" | "weekend";
  onTodayChange?: (today: "weekdays" | "weekend") => void;
  /** 强制展示工作日/周末切换 */
  showDayToggle?: boolean;
  /** 受控选中任务 ID */
  selected?: string;
  /** 非受控初始选中任务 ID */
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  /** 受控限流维度 */
  activeMetric?: RateLimitMetric;
  /** 非受控初始限流维度 */
  defaultMetric?: RateLimitMetric;
  onActiveMetricChange?: (metric: RateLimitMetric) => void;
  /** 受控配额池 ID */
  activePool?: string;
  /** 非受控初始配额池 ID */
  defaultPool?: string;
  onActivePoolChange?: (poolId: string) => void;
  /** 是否允许手动锁钉任务时间 */
  pinnable?: boolean;
  /** 限额倍率模拟选项 */
  capacityScales?: readonly number[];
  /** 受控当前倍率 */
  capacityScale?: number;
  /** 非受控初始倍率 */
  defaultCapacityScale?: number;
  onCapacityScaleChange?: (scale: number) => void;
}

export type RateLimitPlannerProps<TSource = RateLimitPlannerData> = RateLimitPlannerBaseProps &
  DataSourceProps<RateLimitPlannerData, TSource>;
