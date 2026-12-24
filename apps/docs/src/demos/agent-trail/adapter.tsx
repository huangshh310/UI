"use client";

import {
  AgentTrail,
  type AgentTrailData,
  type TrailStepState,
  type TrailToolKind,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalPipelineRun {
  jobTitle: string;
  runnerName: string;
  nodes: readonly {
    key: string;
    label: string;
    phase: TrailStepState;
    toolName: string;
    toolType: TrailToolKind;
    elapsedMs?: number;
    verb?: string;
    requiresApproval?: boolean;
    prompt?: string;
    children?: readonly {
      id: string;
      text: string;
      meta?: string;
      phase: "done" | "running" | "pending" | "failed";
    }[];
  }[];
}

const PRESETS: Record<"running" | "waiting" | "done" | "declined", ExternalPipelineRun> = {
  running: {
    jobTitle: "升级结算接口限流策略",
    runnerName: "发布助手",
    nodes: [
      {
        key: "ticket",
        label: "核对限流变更工单",
        phase: "done",
        toolName: "工单系统",
        toolType: "ticket",
        elapsedMs: 6000,
      },
      {
        key: "config",
        label: "生成网关阈值配置",
        phase: "running",
        toolName: "代码仓库",
        toolType: "repo",
        verb: "生成中",
        elapsedMs: 14000,
        children: [
          { id: "c1", text: "读取当前峰值指标", meta: "p99 42ms", phase: "done" },
          { id: "c2", text: "写入新令牌桶配置", meta: "+12 −4", phase: "running" },
        ],
      },
      {
        key: "apply",
        label: "灰度生效至生产网关",
        phase: "pending",
        toolName: "预览环境",
        toolType: "preview",
        requiresApproval: true,
        prompt: "确认将限流阈值推送至 20% 灰度流量节点。",
      },
    ],
  },
  waiting: {
    jobTitle: "升级结算接口限流策略",
    runnerName: "发布助手",
    nodes: [
      {
        key: "ticket",
        label: "核对限流变更工单",
        phase: "done",
        toolName: "工单系统",
        toolType: "ticket",
        elapsedMs: 6000,
      },
      {
        key: "config",
        label: "生成网关阈值配置",
        phase: "done",
        toolName: "代码仓库",
        toolType: "repo",
        elapsedMs: 28000,
        children: [
          { id: "c1", text: "读取当前峰值指标", meta: "p99 42ms", phase: "done" },
          { id: "c2", text: "写入新令牌桶配置", meta: "+12 −4", phase: "done" },
        ],
      },
      {
        key: "apply",
        label: "灰度生效至生产网关",
        phase: "waiting",
        toolName: "预览环境",
        toolType: "preview",
        requiresApproval: true,
        prompt: "确认将限流阈值推送至 20% 灰度流量节点。",
      },
    ],
  },
  done: {
    jobTitle: "升级结算接口限流策略",
    runnerName: "发布助手",
    nodes: [
      {
        key: "ticket",
        label: "核对限流变更工单",
        phase: "done",
        toolName: "工单系统",
        toolType: "ticket",
        elapsedMs: 6000,
      },
      {
        key: "config",
        label: "生成网关阈值配置",
        phase: "done",
        toolName: "代码仓库",
        toolType: "repo",
        elapsedMs: 28000,
      },
      {
        key: "apply",
        label: "灰度生效至生产网关",
        phase: "done",
        toolName: "预览环境",
        toolType: "preview",
        elapsedMs: 9000,
        requiresApproval: true,
      },
    ],
  },
  declined: {
    jobTitle: "升级结算接口限流策略",
    runnerName: "发布助手",
    nodes: [
      {
        key: "ticket",
        label: "核对限流变更工单",
        phase: "done",
        toolName: "工单系统",
        toolType: "ticket",
        elapsedMs: 6000,
      },
      {
        key: "config",
        label: "生成网关阈值配置",
        phase: "done",
        toolName: "代码仓库",
        toolType: "repo",
        elapsedMs: 28000,
      },
      {
        key: "apply",
        label: "灰度生效至生产网关",
        phase: "declined",
        toolName: "预览环境",
        toolType: "preview",
        requiresApproval: true,
      },
    ],
  },
};

const adaptPipelineRun = (raw: ExternalPipelineRun): AgentTrailData => ({
  title: raw.jobTitle,
  agent: { name: raw.runnerName },
  live: false,
  steps: raw.nodes.map((node) => ({
    id: node.key,
    title: node.label,
    state: node.phase,
    tool: node.toolName,
    toolKind: node.toolType,
    ms: node.elapsedMs,
    statusText: node.verb,
    gate: node.requiresApproval,
    ask: node.prompt,
    substeps: node.children?.map((child) => ({
      id: child.id,
      title: child.text,
      detail: child.meta,
      state: child.phase,
    })),
  })),
});

const PRESET_TABS: readonly { id: keyof typeof PRESETS; label: string }[] = [
  { id: "running", label: "执行中" },
  { id: "waiting", label: "待你确认" },
  { id: "done", label: "全部完成" },
  { id: "declined", label: "已拒绝" },
];

export default function AgentTrailAdapterDemo() {
  const [preset, setPreset] = useState<keyof typeof PRESETS>("waiting");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {PRESET_TABS.map((tab) => (
          <Button
            key={tab.id}
            size="sm"
            variant={preset === tab.id ? "primary" : "outline"}
            onClick={() => setPreset(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      <AgentTrail
        data={PRESETS[preset]}
        adapter={adaptPipelineRun}
        onApprove={() => setPreset("done")}
        onDecline={() => setPreset("declined")}
      />
    </div>
  );
}
