/**
 * AiTestResults 的默认文案、汇总聚合与筛选逻辑。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AiTestCase,
  AiTestFile,
  AiTestFilter,
  AiTestResultsLabels,
  AiTestRunSummary,
} from "./ai-test-results.types.js";

export const DEFAULT_AI_TEST_RESULTS_LABELS: AiTestResultsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无测试结果",
  filterGroup: "测试结果筛选",
  filterAll: "全部",
  filterFailed: "失败",
  filterSkipped: "跳过",
  filterSlow: "慢速",
  copyReport: "复制测试报告",
  copy: "复制摘要",
  copied: "已复制",
  summaryLine: (s) => `${s.passed} 通过，${s.failed} 失败，${s.skipped} 跳过 · ${s.duration}`,
  failedCount: (count) => `${count} 失败`,
  fileMeta: (total, duration) => `${total} 用例 · ${duration}`,
  skipped: "跳过",
  expandCase: (name) => `展开用例 ${name}`,
  collapseCase: (name) => `收起用例 ${name}`,
  expected: "- Expected",
  received: "+ Received",
};

/** 默认耗时格式：不足 1 秒显示毫秒，否则保留一位小数的秒 */
export const formatTestDuration = (ms: number): string =>
  ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;

export function computeSummary(
  files: AiTestFile[],
  formatDuration: (ms: number) => string,
): AiTestRunSummary {
  const summary = { passed: 0, failed: 0, skipped: 0 };
  let totalMs = 0;
  for (const file of files) {
    totalMs += file.durationMs;
    for (const item of file.cases) summary[item.status] += 1;
  }
  return { ...summary, duration: formatDuration(totalMs) };
}

export function matchesFilter(
  item: AiTestCase,
  filter: AiTestFilter,
  slowThresholdMs: number,
): boolean {
  if (filter === "all") return true;
  if (filter === "failed") return item.status === "failed";
  if (filter === "skipped") return item.status === "skipped";
  return item.durationMs >= slowThresholdMs;
}

export function buildMetrics(
  files: AiTestFile[],
  summary: AiTestRunSummary,
  slowThresholdMs: number,
): Record<AiTestFilter, number> {
  return {
    all: summary.passed + summary.failed + summary.skipped,
    failed: summary.failed,
    skipped: summary.skipped,
    slow: files.reduce(
      (acc, file) => acc + file.cases.filter((c) => c.durationMs >= slowThresholdMs).length,
      0,
    ),
  };
}
