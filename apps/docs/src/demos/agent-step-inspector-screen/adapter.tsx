"use client";

import { AgentStepInspectorScreen, type AgentStepInspectorData } from "@matt-ui/screens";
import { RAW_PIPELINE_STEP_SNAPSHOT, type RawPipelineStepSnapshot } from "./data";

const adaptPipelineStepSnapshot = (raw: RawPipelineStepSnapshot): AgentStepInspectorData => ({
  runId: raw.pipelineRun,
  stepName: raw.nodeName,
  description: "通过 adapter 将流水线单步原始回放数据映射为三段式深度检查视图",
  model: raw.llm,
  status: raw.rows.some((row) => !row.ok) ? "partial_failed" : "completed",
  durationMs: raw.latency,
  input: {
    title: "原始工单批次",
    format: "JSON",
    recordCount: raw.rows.length,
    summaryFields: [{ key: "运行编号", value: raw.pipelineRun }],
    rawPreview: raw.rows.map((row) => `${row.key}: ${row.rawIn}`).join("\n"),
  },
  items: raw.rows.map((row) => ({
    id: row.key,
    label: row.title,
    status: row.ok ? "passed" : "failed",
    durationMs: row.ms,
    inputPreview: row.rawIn,
    transformedOutput: row.rawOut,
    errorReason: row.err,
  })),
  output: {
    title: "分类标签汇总",
    format: "JSON",
    recordCount: raw.rows.filter((row) => row.ok).length,
    summaryFields: [{ key: "模型引擎", value: raw.llm }],
    rawPreview: JSON.stringify(
      raw.rows.filter((row) => row.ok).map((row) => row.key),
      null,
      2,
    ),
  },
});

export default function AgentStepInspectorScreenAdapterDemo() {
  return (
    <AgentStepInspectorScreen
      data={RAW_PIPELINE_STEP_SNAPSHOT}
      adapter={adaptPipelineStepSnapshot}
      labels={{ askWhyAction: "诊断失败根因" }}
    />
  );
}
