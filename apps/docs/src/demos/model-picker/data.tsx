"use client";

import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import type { PickerGroup, PickerModel } from "@matt-ui/ui";
import { Terminal } from "lucide-react";
import type { ReactNode } from "react";

const mk = (
  id: string,
  name: string,
  description: string,
  icon: ReactNode,
  scores: [number, number, number],
  latencyMs: number,
  pricePerM: number,
  extra?: Partial<PickerModel>,
): PickerModel => ({
  id,
  name,
  description,
  icon,
  speed: scores[0],
  quality: scores[1],
  cost: scores[2],
  latencyMs,
  pricePerM,
  ...extra,
});

export const CHAT_MODELS: readonly PickerModel[] = [
  mk("claude-opus", "Claude Opus", "复杂推理", <Claude.Color size={13} />, [2, 5, 5], 2100, 25),
  mk("gpt-5", "GPT-5", "日常主力", <OpenAI size={13} />, [4, 4, 3], 900, 15),
  mk("gemini-flash", "Gemini Flash", "轻量极速", <Gemini.Color size={13} />, [5, 3, 1], 400, 4),
  { id: "auto", name: "Auto", description: "按消息自动分配" },
];

export const PROVIDER_GROUPS: readonly PickerGroup[] = [
  { id: "anthropic", label: "Anthropic", icon: <Claude.Color size={13} />, meta: "200K 上下文" },
  { id: "openai", label: "OpenAI", icon: <OpenAI size={13} />, meta: "400K 上下文" },
  { id: "google", label: "Google", icon: <Gemini.Color size={13} />, meta: "1M 上下文" },
  { id: "deepseek", label: "DeepSeek", icon: <DeepSeek.Color size={13} />, meta: "开源推理" },
];

export const PROVIDER_MODELS: readonly PickerModel[] = [
  mk(
    "claude-opus",
    "Claude Opus",
    "复杂架构推理",
    <Claude.Color size={13} />,
    [2, 5, 5],
    2100,
    25,
    { group: "anthropic", badge: "主力" },
  ),
  mk(
    "claude-sonnet",
    "Claude Sonnet",
    "日常工程编码",
    <Claude.Color size={13} />,
    [4, 4, 3],
    900,
    15,
    { group: "anthropic" },
  ),
  mk("gpt-5", "GPT-5", "全能通用编排", <OpenAI size={13} />, [4, 5, 3], 1000, 15, {
    group: "openai",
    badge: "推荐",
  }),
  mk("gpt-5-mini", "GPT-5 Mini", "高频低延迟", <OpenAI size={13} />, [5, 3, 1], 380, 3, {
    group: "openai",
  }),
  mk(
    "gemini-pro",
    "Gemini 2.5 Pro",
    "长仓库检索",
    <Gemini.Color size={13} />,
    [3, 5, 2],
    1300,
    10,
    { group: "google" },
  ),
  mk("gemini-flash", "Gemini Flash", "百万级极速", <Gemini.Color size={13} />, [5, 3, 1], 350, 2, {
    group: "google",
  }),
  mk(
    "deepseek-r1",
    "DeepSeek R1",
    "深度推理验证",
    <DeepSeek.Color size={13} />,
    [3, 4, 1],
    1200,
    2,
    { group: "deepseek", badge: "开源" },
  ),
  { id: "auto", name: "Auto", description: "跨供应商按消息自动路由" },
];

export const AGENT_CLI_GROUPS: readonly PickerGroup[] = [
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

export const AGENT_CLI_MODELS: readonly PickerModel[] = [
  mk(
    "cc-opus",
    "Opus 4.5",
    "跨文件重构与架构审查",
    <Claude.Color size={13} />,
    [2, 5, 5],
    2000,
    25,
    { group: "claude-code", badge: "默认" },
  ),
  mk(
    "cc-sonnet",
    "Sonnet 4.5",
    "高频迭代与单测修复",
    <Claude.Color size={13} />,
    [4, 4, 3],
    850,
    15,
    { group: "claude-code" },
  ),
  mk("cc-haiku", "Haiku 4.5", "快速检索与轻量脚本", <Claude.Color size={13} />, [5, 3, 1], 380, 4, {
    group: "claude-code",
  }),
  mk(
    "codex-gpt5",
    "GPT-5.3 Codex",
    "端到端沙箱任务闭环",
    <OpenAI size={13} />,
    [4, 5, 3],
    950,
    12,
    { group: "codex-cli", badge: "沙箱" },
  ),
  mk("codex-mini", "Codex Mini", "命令补全与即时诊断", <OpenAI size={13} />, [5, 3, 1], 400, 3, {
    group: "codex-cli",
  }),
  mk(
    "gemini-cli-pro",
    "Gemini 2.5 Pro",
    "整库索引与跨包追踪",
    <Gemini.Color size={13} />,
    [3, 5, 2],
    1250,
    10,
    { group: "gemini-cli", badge: "1M" },
  ),
  mk(
    "gemini-cli-flash",
    "Gemini 2.5 Flash",
    "轻量命令行问答",
    <Gemini.Color size={13} />,
    [5, 3, 1],
    360,
    2,
    { group: "gemini-cli" },
  ),
  mk(
    "opencode-r1",
    "DeepSeek R1",
    "开源深度推理引擎",
    <DeepSeek.Color size={13} />,
    [3, 4, 1],
    1100,
    2,
    { group: "opencode", badge: "本地" },
  ),
  { id: "opencode-auto", name: "Auto", description: "按命令复杂度分配 CLI 与模型" },
];

export const COMPOSER_MODELS: readonly PickerModel[] = [
  mk("claude-opus", "Claude Opus", "复杂推理", <Claude.Color size={14} />, [2, 5, 5], 2100, 25),
  mk("gpt-5", "GPT-5", "日常主力", <OpenAI size={14} />, [4, 4, 3], 900, 15),
  mk("deepseek-r1", "DeepSeek R1", "开源高性价比", <DeepSeek.Color size={14} />, [4, 4, 1], 700, 2),
  mk("gemini-flash", "Gemini Flash", "轻量极速", <Gemini.Color size={14} />, [5, 3, 1], 400, 4),
  { id: "auto", name: "Auto", description: "按消息自动分配" },
];
