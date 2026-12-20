import type { ComponentDoc } from "./registry.types";

export const AI_TEST_RESULTS_DOC: ComponentDoc = {
  slug: "ai-test-results",
  name: "AI Test Results",
  description:
    "智能体测试报告面板。报告数据由使用者提供并可经 adapter 从测试运行器输出转换，支持通过/失败/跳过汇总、受控筛选、文件分组、失败断言 Expected/Received Diff 与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "ai-test-results",
  createdAt: "2026-11-24",
  usage: `import { useState } from "react";
import {
  AiTestResults,
  type AiTestFilter,
  type AiTestResultsData,
} from "@/components/ui/ai-test-results";

// 测试运行器输出的原始 JSON，字段命名由运行器决定
interface RunnerReport {
  testResults: {
    name: string;
    duration: number;
    assertionResults: { title: string; status: "passed" | "failed" | "pending"; duration: number | null }[];
  }[];
}

const toTestResults = (report: RunnerReport): AiTestResultsData => ({
  files: report.testResults.map((file) => ({
    id: file.name,
    path: file.name,
    durationMs: file.duration,
    cases: file.assertionResults.map((test, index) => ({
      id: \`\${file.name}-\${index}\`,
      name: test.title,
      status: test.status === "pending" ? "skipped" : test.status,
      durationMs: test.duration ?? 0,
    })),
  })),
});

export function TestReport({ report, isLoading, error, rerun }: {
  report?: RunnerReport;
  isLoading: boolean;
  error?: string;
  rerun: () => void;
}) {
  const [filter, setFilter] = useState<AiTestFilter>("failed");
  return (
    <AiTestResults
      data={report}
      adapter={toTestResults}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={rerun}
      filter={filter}
      onFilterChange={setFilter}
      onCopy={(summary) => track("copy-test-summary", summary)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "测试汇总、状态筛选与断言 Diff",
      description:
        "汇总通过/失败/跳过计数与耗时，受控筛选全部/失败/跳过/慢速，失败用例默认展开并高亮 Expected / Received 差异。",
      file: "ai-test-results/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动报告区域的加载骨架、空态与带重试的错误态。",
      file: "ai-test-results/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入测试运行器输出",
      description:
        "data 直接传入运行器原始 JSON，adapter 转换为 AiTestResultsData；同时演示 formatDuration 与 labels 覆盖。",
      file: "ai-test-results/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiTestResultsData | TSource",
      defaultValue: "—",
      description: "测试报告：files 按文件分组的用例，可选 summary 汇总；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiTestResultsData",
      defaultValue: "—",
      description: "把测试运行器输出转换为 AiTestResultsData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时 files 非空为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<AiTestResultsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖筛选项、复制按钮、汇总行、计数模板、展开/收起读屏文案与状态文案。",
    },
    {
      name: "filter",
      type: '"all" | "failed" | "skipped" | "slow"',
      defaultValue: "—",
      description: "受控的筛选条件。",
    },
    {
      name: "defaultFilter",
      type: '"all" | "failed" | "skipped" | "slow"',
      defaultValue: '"all"',
      description: "非受控的初始筛选条件。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的面板展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: "非受控的初始展开状态。",
    },
    {
      name: "slowThresholdMs",
      type: "number",
      defaultValue: "200",
      description: "归类为“慢速”筛选桶的耗时阈值（毫秒）。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / s 自动换算",
      description: "覆盖聚合总耗时、文件与用例耗时的格式化。",
    },
    {
      name: "variant",
      type: '"card" | "seamless"',
      defaultValue: '"card"',
      description: "容器视觉变体（卡片或无缝嵌入）。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onFilterChange",
      type: "(filter: AiTestFilter) => void",
      defaultValue: "—",
      description: "切换筛选条件时触发。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开或折叠面板时触发。",
    },
    {
      name: "onCopy",
      type: "(summaryText: string) => void",
      defaultValue: "—",
      description: "复制测试报告摘要时触发，参数为汇总行文本。",
    },
  ],
  accessibility: [
    "状态筛选按钮放在带 aria-label 的 fieldset 中并暴露 aria-pressed；各文件与用例折叠节点均提供 aria-expanded。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报，重试按钮可键盘操作。",
    "通过/失败除颜色外同时使用勾/叉图标与文字计数，不以颜色作为唯一信息来源。",
  ],
};
