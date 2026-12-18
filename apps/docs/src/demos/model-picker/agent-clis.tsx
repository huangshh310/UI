"use client";

import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import {
  ModelPicker,
  type ModelPickerEffort,
  type PickerGroup,
  type PickerModel,
} from "@matt-ui/ui";
import { ArrowUp, Terminal } from "lucide-react";
import { useState } from "react";

const AGENT_CLI_GROUPS: readonly PickerGroup[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    icon: <Claude.Color size={13} />,
    meta: "本地终端 · 工具审批",
  },
  { id: "codex-cli", label: "Codex CLI", icon: <OpenAI size={13} />, meta: "沙箱执行 · 自动补丁" },
  {
    id: "gemini-cli",
    label: "Gemini CLI",
    icon: <Gemini.Color size={13} />,
    meta: "1M 仓库上下文",
  },
  {
    id: "opencode",
    label: "OpenCode",
    icon: <Terminal className="size-3" />,
    meta: "多模型本地路由",
  },
];

const AGENT_CLI_MODELS: readonly PickerModel[] = [
  {
    id: "cc-opus",
    name: "Opus 4.5",
    description: "跨文件重构与架构审查",
    group: "claude-code",
    badge: "默认",
    icon: <Claude.Color size={13} />,
    speed: 2,
    quality: 5,
    cost: 5,
    latencyMs: 2000,
    pricePerM: 25,
  },
  {
    id: "cc-sonnet",
    name: "Sonnet 4.5",
    description: "高频迭代与单测修复",
    group: "claude-code",
    icon: <Claude.Color size={13} />,
    speed: 4,
    quality: 4,
    cost: 3,
    latencyMs: 850,
    pricePerM: 15,
  },
  {
    id: "cc-haiku",
    name: "Haiku 4.5",
    description: "快速检索与轻量脚本",
    group: "claude-code",
    icon: <Claude.Color size={13} />,
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 380,
    pricePerM: 4,
  },
  {
    id: "codex-gpt5",
    name: "GPT-5.3 Codex",
    description: "端到端沙箱任务闭环",
    group: "codex-cli",
    badge: "沙箱",
    icon: <OpenAI size={13} />,
    speed: 4,
    quality: 5,
    cost: 3,
    latencyMs: 950,
    pricePerM: 12,
  },
  {
    id: "codex-mini",
    name: "Codex Mini",
    description: "命令补全与即时诊断",
    group: "codex-cli",
    icon: <OpenAI size={13} />,
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 400,
    pricePerM: 3,
  },
  {
    id: "gemini-cli-pro",
    name: "Gemini 2.5 Pro",
    description: "整库索引与跨包追踪",
    group: "gemini-cli",
    badge: "1M",
    icon: <Gemini.Color size={13} />,
    speed: 3,
    quality: 5,
    cost: 2,
    latencyMs: 1250,
    pricePerM: 10,
  },
  {
    id: "gemini-cli-flash",
    name: "Gemini 2.5 Flash",
    description: "轻量命令行问答",
    group: "gemini-cli",
    icon: <Gemini.Color size={13} />,
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 360,
    pricePerM: 2,
  },
  {
    id: "opencode-r1",
    name: "DeepSeek R1",
    description: "开源深度推理引擎",
    group: "opencode",
    badge: "本地",
    icon: <DeepSeek.Color size={13} />,
    speed: 3,
    quality: 4,
    cost: 1,
    latencyMs: 1100,
    pricePerM: 2,
  },
  {
    id: "opencode-auto",
    name: "Auto",
    description: "按命令复杂度分配 CLI 与模型",
  },
];

export function ModelPickerAgentClis() {
  const [modelId, setModelId] = useState("cc-opus");
  const [thinking, setThinking] = useState(true);
  const [effort, setEffort] = useState<ModelPickerEffort>("medium");
  const [webSearch, setWebSearch] = useState(false);

  return (
    <div className="mx-auto flex min-h-[500px] w-full max-w-md flex-col items-center justify-start pt-2">
      <div className="flex w-full max-w-[380px] flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs">
        <div className="px-1 text-[13px] text-muted-foreground">
          选择执行的 Agent CLI 与底层模型…
        </div>
        <div className="flex items-center justify-between gap-2">
          <ModelPicker
            models={AGENT_CLI_MODELS}
            groups={AGENT_CLI_GROUPS}
            groupLayout="tabs"
            showGroupInTrigger
            value={modelId}
            onChange={setModelId}
            thinking={thinking}
            onThinkingChange={setThinking}
            effort={effort}
            onEffortChange={setEffort}
            webSearch={webSearch}
            onWebSearchChange={setWebSearch}
            defaultOpen
          />
          <button
            type="button"
            aria-label="发送任务"
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-foreground text-background transition-opacity hover:opacity-90"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
