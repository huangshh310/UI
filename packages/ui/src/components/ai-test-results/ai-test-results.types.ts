/**
 * AiTestResults 的公开类型：测试报告数据模型、文案、状态与受控属性。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiTestStatus = "passed" | "failed" | "skipped";

export type AiTestFilter = "all" | "failed" | "skipped" | "slow";

export type AiTestResultsVariant = "card" | "seamless";

export interface AiTestDiffLine {
  type: "context" | "expected" | "received";
  text: string;
}

export interface AiTestFailure {
  name: string;
  message: string;
  diff?: AiTestDiffLine[];
}

export interface AiTestCase {
  id: string;
  suite?: string;
  name: string;
  status: AiTestStatus;
  durationMs: number;
  failure?: AiTestFailure;
}

export interface AiTestFile {
  id: string;
  path: string;
  durationMs: number;
  /** 文件真实总用例数（可选，不传则按 cases.length 计算） */
  totalCount?: number;
  cases: AiTestCase[];
}

export interface AiTestRunSummary {
  passed: number;
  failed: number;
  skipped: number;
  /** 已格式化的总耗时 */
  duration: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从测试运行器输出转换 */
export interface AiTestResultsData {
  /** 按测试文件分组的用例 */
  files: AiTestFile[];
  /** 汇总计数；省略时从 files 聚合 */
  summary?: AiTestRunSummary;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiTestResultsLabels extends DataStateLabels {
  /** 筛选组的无障碍名称 */
  filterGroup: string;
  filterAll: string;
  filterFailed: string;
  filterSkipped: string;
  filterSlow: string;
  /** 复制按钮的无障碍名称 */
  copyReport: string;
  copy: string;
  copied: string;
  /** 顶栏汇总行，也是复制到剪贴板的文本 */
  summaryLine: (summary: AiTestRunSummary) => string;
  /** 文件头部失败计数 */
  failedCount: (count: number) => string;
  /** 文件头部用例数与耗时 */
  fileMeta: (total: number, duration: string) => string;
  /** 跳过用例代替耗时显示的文字 */
  skipped: string;
  expandCase: (name: string) => string;
  collapseCase: (name: string) => string;
  expected: string;
  received: string;
}

export interface AiTestResultsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, DataStatusProps {
  /** 判定为“慢速”用例的阈值（毫秒），默认 200 */
  slowThresholdMs?: number;
  /** 受控的筛选条件 */
  filter?: AiTestFilter;
  /** 非受控的初始筛选条件，默认 "all" */
  defaultFilter?: AiTestFilter;
  /** 切换筛选条件时触发 */
  onFilterChange?: (filter: AiTestFilter) => void;
  /** 受控的面板展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态，默认 true */
  defaultOpen?: boolean;
  /** 展开或折叠面板时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 容器视觉风格：标准卡片（card）或无框画布（seamless） */
  variant?: AiTestResultsVariant;
  /** 覆盖耗时格式化（聚合总耗时、文件与用例耗时） */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiTestResultsLabels>;
  /** 复制测试报告摘要时触发，参数为汇总行文本 */
  onCopy?: (summaryText: string) => void;
}

export type AiTestResultsProps<TSource = AiTestResultsData> = AiTestResultsBaseProps &
  DataSourceProps<AiTestResultsData, TSource>;
