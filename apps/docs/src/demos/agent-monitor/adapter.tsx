"use client";

import {
  AgentMonitor,
  type AgentMonitorData,
  type AgentRunStep,
  type MonitorRunState,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalRunnerLog {
  worker: { title: string; lane: string };
  phase: MonitorRunState;
  durationSec: number;
  spendUsd: number;
  pendingCmd?: { title: string; shell: string };
  failureReason?: string;
  diffStats?: { ins: number; del: number };
  entries: readonly {
    id: string;
    name: string;
    phase: AgentRunStep["state"];
    category: AgentRunStep["kind"];
    tool: string;
    startAt: number;
    costSec: number;
    note: string;
    stdout: string;
  }[];
}

const PRESET_LOGS: Record<"running" | "waiting" | "failed" | "finished", ExternalRunnerLog> = {
  running: {
    worker: { title: "构建巡检员", lane: "夜间质量门禁" },
    phase: "running",
    durationSec: 15,
    spendUsd: 0.017,
    entries: [
      {
        id: "lint",
        name: "执行静态规则扫描",
        phase: "done",
        category: "search",
        tool: "lint.check",
        startAt: 0,
        costSec: 5,
        note: "扫描工作区 42 个变更文件，零告警通过。",
        stdout: "0 errors, 0 warnings in 4.9s",
      },
      {
        id: "bundle",
        name: "分析产物体积回归",
        phase: "running",
        category: "run",
        tool: "bundle.audit",
        startAt: 5,
        costSec: 10,
        note: "对比基线包体大小与核心入口树摇结果。",
        stdout: "gzip delta: +0.4 KB (within 5 KB budget)",
      },
    ],
  },
  waiting: {
    worker: { title: "构建巡检员", lane: "夜间质量门禁" },
    phase: "waiting",
    durationSec: 21,
    spendUsd: 0.023,
    pendingCmd: {
      title: "等待审批：发布正式版 v3.2.0",
      shell: "release publish v3.2.0 --latest",
    },
    entries: [
      {
        id: "lint",
        name: "执行静态规则扫描",
        phase: "done",
        category: "search",
        tool: "lint.check",
        startAt: 0,
        costSec: 5,
        note: "扫描工作区 42 个变更文件，零告警通过。",
        stdout: "0 errors, 0 warnings in 4.9s",
      },
      {
        id: "bundle",
        name: "分析产物体积回归",
        phase: "done",
        category: "run",
        tool: "bundle.audit",
        startAt: 5,
        costSec: 13,
        note: "全部入口包体积均满足门禁预算。",
        stdout: "all 6 entrypoints within budget",
      },
      {
        id: "tag",
        name: "等待审批：发布正式版 v3.2.0",
        phase: "running",
        category: "run",
        tool: "release.cli",
        startAt: 18,
        costSec: 3,
        note: "需确认后向仓库写入正式版本标签。",
        stdout: "awaiting operator approval...",
      },
    ],
  },
  failed: {
    worker: { title: "构建巡检员", lane: "夜间质量门禁" },
    phase: "failed",
    durationSec: 18,
    spendUsd: 0.019,
    failureReason: "镜像仓库鉴权令牌已过期（HTTP 401）",
    entries: [
      {
        id: "lint",
        name: "执行静态规则扫描",
        phase: "done",
        category: "search",
        tool: "lint.check",
        startAt: 0,
        costSec: 5,
        note: "扫描工作区 42 个变更文件，零告警通过。",
        stdout: "0 errors, 0 warnings in 4.9s",
      },
      {
        id: "push",
        name: "推送生产镜像",
        phase: "failed",
        category: "web",
        tool: "registry.push",
        startAt: 5,
        costSec: 13,
        note: "上传容器层摘要时被远端拒绝。",
        stdout: "ERR 401 unauthorized: registry token expired",
      },
    ],
  },
  finished: {
    worker: { title: "构建巡检员", lane: "夜间质量门禁" },
    phase: "finished",
    durationSec: 28,
    spendUsd: 0.032,
    diffStats: { ins: 96, del: 18 },
    entries: [
      {
        id: "lint",
        name: "执行静态规则扫描",
        phase: "done",
        category: "search",
        tool: "lint.check",
        startAt: 0,
        costSec: 5,
        note: "扫描工作区 42 个变更文件，零告警通过。",
        stdout: "0 errors, 0 warnings in 4.9s",
      },
      {
        id: "push",
        name: "推送生产镜像",
        phase: "done",
        category: "web",
        tool: "registry.push",
        startAt: 5,
        costSec: 15,
        note: "双架构镜像推送并签名完成。",
        stdout: "pushed release-api:v3.2.0",
      },
      {
        id: "probe",
        name: "核验线上健康检查",
        phase: "done",
        category: "read",
        tool: "health.probe",
        startAt: 20,
        costSec: 8,
        note: "4 个生产区域探针全部绿色。",
        stdout: "regions healthy: 4/4 | p95=39ms",
      },
    ],
  },
};

const adaptRunnerLog = (raw: ExternalRunnerLog): AgentMonitorData => ({
  agent: { name: raw.worker.title, role: raw.worker.lane, color: "var(--ui-palette-teal)" },
  state: raw.phase,
  elapsed: raw.durationSec,
  cost: raw.spendUsd,
  ask: raw.pendingCmd ? { title: raw.pendingCmd.title, command: raw.pendingCmd.shell } : undefined,
  outcome:
    raw.failureReason || raw.diffStats
      ? {
          error: raw.failureReason,
          added: raw.diffStats?.ins,
          removed: raw.diffStats?.del,
        }
      : undefined,
  steps: raw.entries.map((item) => ({
    id: item.id,
    label: item.name,
    state: item.phase,
    kind: item.category,
    tool: item.tool,
    since: item.startAt,
    took: item.costSec,
    detail: item.note,
    output: item.stdout,
  })),
});

const MODE_OPTIONS: readonly { id: keyof typeof PRESET_LOGS; label: string }[] = [
  { id: "running", label: "运行中" },
  { id: "waiting", label: "需你确认" },
  { id: "failed", label: "失败重试" },
  { id: "finished", label: "已完成" },
];

export default function AgentMonitorAdapterDemo() {
  const [mode, setMode] = useState<keyof typeof PRESET_LOGS>("waiting");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {MODE_OPTIONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={mode === item.id ? "primary" : "outline"}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <AgentMonitor
        data={PRESET_LOGS[mode]}
        adapter={adaptRunnerLog}
        onAllow={() => setMode("finished")}
        onDecline={() => setMode("failed")}
        onRestart={() => setMode("running")}
      />
    </div>
  );
}
