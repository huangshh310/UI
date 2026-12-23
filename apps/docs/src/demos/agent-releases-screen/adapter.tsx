"use client";

import { AgentReleasesScreen, type AgentReleasesData } from "@matt-ui/screens";
import { RAW_RELEASE_PIPELINE_SNAPSHOT, type RawReleasePipelineSnapshot } from "./data";

const buildPipelineMetrics = (
  raw: RawReleasePipelineSnapshot,
): AgentReleasesData["releases"][number]["metrics"] => [
  {
    id: "m-sr",
    key: "success_rate",
    label: "任务成功率",
    unit: "%",
    baselineValue: raw.successPair[0],
    candidateValue: raw.successPair[1],
    higherIsBetter: true,
  },
  {
    id: "m-lat",
    key: "latency",
    label: "P95 响应延迟",
    unit: "ms",
    baselineValue: raw.latencyPair[0],
    candidateValue: raw.latencyPair[1],
    higherIsBetter: false,
  },
];

const adaptReleaseSnapshot = (raw: RawReleasePipelineSnapshot): AgentReleasesData => ({
  title: raw.pipelineTitle,
  subtitle: "通过 adapter 将发布流水线快照映射为灰度发布与 Prompt Diff 对比视图",
  agentName: raw.targetAgent,
  releases: [
    {
      id: raw.tag,
      version: raw.tag,
      baselineVersion: raw.prevTag,
      summary: raw.note,
      author: raw.owner,
      createdAt: "2026-12-22 11:05",
      status: "canary",
      currentStageIndex: 0,
      stages: [
        { id: "s-10", label: "10% 灰度", trafficPercent: raw.stagePct, state: "active" },
        { id: "s-50", label: "50% 放量", trafficPercent: 50, state: "pending" },
        { id: "s-100", label: "100% 全量", trafficPercent: 100, state: "pending" },
      ],
      metrics: buildPipelineMetrics(raw),
      gates: [
        {
          id: "g-auto",
          name: "稽核规则准确率门禁",
          category: "质量门禁",
          status: "passed",
          detail: "200 条发票交叉稽核回归集全部通过。",
          metricSummary: "98.8% >= 97%",
        },
      ],
      promptDiff: [
        { id: "p-1", lineNumberBaseline: 6, type: "removed", content: raw.removedLine },
        { id: "p-2", lineNumberCandidate: 6, type: "added", content: raw.addedLine },
      ],
    },
  ],
});

export default function AgentReleasesScreenAdapterDemo() {
  return (
    <AgentReleasesScreen
      data={RAW_RELEASE_PIPELINE_SNAPSHOT}
      adapter={adaptReleaseSnapshot}
      labels={{ rolloutHeading: "流水线灰度轨道" }}
    />
  );
}
