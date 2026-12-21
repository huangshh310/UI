"use client";

/**
 * PromptTray 示例独立数据：分组模型清单（采用 @lobehub/icons 品牌图标）、四种模式定义与初始附件列表。
 */
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { PromptTrayFile, PromptTrayMode, PromptTrayModel } from "@matt-ui/ui";
import { Bug, HelpCircle, Layers, Route } from "lucide-react";

export const PROMPT_TRAY_MODELS: readonly PromptTrayModel[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    short: "Opus 5.5",
    group: "Anthropic",
    icon: <Claude.Color size={15} />,
  },
  {
    id: "sonnet",
    name: "Claude Sonnet 5.5",
    short: "Sonnet 5.5",
    group: "Anthropic",
    icon: <Claude.Color size={15} />,
  },
  {
    id: "haiku",
    name: "Claude Haiku 5.5",
    short: "Haiku 5.5",
    group: "Anthropic",
    icon: <Claude.Color size={15} />,
  },
  { id: "gpt5", name: "GPT-5", short: "GPT-5", group: "OpenAI", icon: <OpenAI size={15} /> },
  {
    id: "gpt5m",
    name: "GPT-5 mini",
    short: "GPT-5 mini",
    group: "OpenAI",
    icon: <OpenAI size={15} />,
  },
  {
    id: "gpro",
    name: "Gemini 2.5 Pro",
    short: "Gemini 2.5 Pro",
    group: "Google",
    icon: <Gemini.Color size={15} />,
  },
  {
    id: "gflash",
    name: "Gemini 2.5 Flash",
    short: "Gemini 2.5 Flash",
    group: "Google",
    icon: <Gemini.Color size={15} />,
  },
];

export const PROMPT_TRAY_MODES: readonly PromptTrayMode[] = [
  {
    id: "plan",
    label: "规划",
    note: "先梳理执行步骤",
    color: "var(--ui-trail-strong)",
    placeholder: "描述你希望规划的任务步骤",
    icon: <Route className="h-3.5 w-3.5" />,
  },
  {
    id: "debug",
    label: "排查",
    note: "定位问题根因",
    color: "var(--ui-destructive)",
    placeholder: "描述故障现象，或直接粘贴报错日志",
    icon: <Bug className="h-3.5 w-3.5" />,
  },
  {
    id: "multi",
    label: "并行",
    note: "拆分为多智能体并行处理",
    color: "var(--ui-info)",
    placeholder: "描述需要拆解并行的目标",
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  {
    id: "ask",
    label: "问答",
    note: "仅回答问题，不修改文件",
    color: "var(--ui-success)",
    placeholder: "输入需要解答的问题",
    icon: <HelpCircle className="h-3.5 w-3.5" />,
  },
];

export const PROMPT_TRAY_INITIAL_FILES: readonly PromptTrayFile[] = [
  { id: "review-pdf", name: "设计评审 — 第 48 周.pdf", size: 2_516_582, kind: "file" },
  { id: "composer-img", name: "composer-v8.png", size: 1_153_433, kind: "image" },
];

export const PROMPT_TRAY_INITIAL_TEXT =
  "总结本周设计评审结论，并在明日站会前整理出动效规范与输入器相关的决策项。";
