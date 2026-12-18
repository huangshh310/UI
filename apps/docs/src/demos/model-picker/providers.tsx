"use client";

import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import {
  ModelPicker,
  type ModelPickerEffort,
  type ModelPickerGroupLayout,
  type PickerGroup,
  type PickerModel,
} from "@matt-ui/ui";
import { ArrowUp } from "lucide-react";
import { useState } from "react";

const PROVIDER_GROUPS: readonly PickerGroup[] = [
  { id: "anthropic", label: "Anthropic", icon: <Claude.Color size={13} />, meta: "200K 上下文" },
  { id: "openai", label: "OpenAI", icon: <OpenAI size={13} />, meta: "400K 上下文" },
  { id: "google", label: "Google", icon: <Gemini.Color size={13} />, meta: "1M 上下文" },
  { id: "deepseek", label: "DeepSeek", icon: <DeepSeek.Color size={13} />, meta: "开源推理" },
];

const PROVIDER_MODELS: readonly PickerModel[] = [
  {
    id: "claude-opus",
    name: "Claude Opus",
    description: "复杂架构推理",
    group: "anthropic",
    badge: "主力",
    icon: <Claude.Color size={13} />,
    speed: 2,
    quality: 5,
    cost: 5,
    latencyMs: 2100,
    pricePerM: 25,
  },
  {
    id: "claude-sonnet",
    name: "Claude Sonnet",
    description: "日常工程编码",
    group: "anthropic",
    icon: <Claude.Color size={13} />,
    speed: 4,
    quality: 4,
    cost: 3,
    latencyMs: 900,
    pricePerM: 15,
  },
  {
    id: "gpt-5",
    name: "GPT-5",
    description: "全能通用编排",
    group: "openai",
    badge: "推荐",
    icon: <OpenAI size={13} />,
    speed: 4,
    quality: 5,
    cost: 3,
    latencyMs: 1000,
    pricePerM: 15,
  },
  {
    id: "gpt-5-mini",
    name: "GPT-5 Mini",
    description: "高频低延迟",
    group: "openai",
    icon: <OpenAI size={13} />,
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 380,
    pricePerM: 3,
  },
  {
    id: "gemini-pro",
    name: "Gemini 2.5 Pro",
    description: "长仓库检索",
    group: "google",
    icon: <Gemini.Color size={13} />,
    speed: 3,
    quality: 5,
    cost: 2,
    latencyMs: 1300,
    pricePerM: 10,
  },
  {
    id: "gemini-flash",
    name: "Gemini Flash",
    description: "百万级极速",
    group: "google",
    icon: <Gemini.Color size={13} />,
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 350,
    pricePerM: 2,
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek R1",
    description: "深度推理验证",
    group: "deepseek",
    badge: "开源",
    icon: <DeepSeek.Color size={13} />,
    speed: 3,
    quality: 4,
    cost: 1,
    latencyMs: 1200,
    pricePerM: 2,
  },
  {
    id: "auto",
    name: "Auto",
    description: "跨供应商按消息自动路由",
  },
];

function useProvidersDemo() {
  const [layout, setLayout] = useState<ModelPickerGroupLayout>("tabs");
  const [modelId, setModelId] = useState("claude-opus");
  const [thinking, setThinking] = useState(true);
  const [effort, setEffort] = useState<ModelPickerEffort>("medium");
  const [webSearch, setWebSearch] = useState(false);
  const [open, setOpen] = useState(true);

  const changeLayout = (next: ModelPickerGroupLayout) => {
    setLayout(next);
    setOpen(true);
  };

  return {
    layout,
    changeLayout,
    modelId,
    setModelId,
    thinking,
    setThinking,
    effort,
    setEffort,
    webSearch,
    setWebSearch,
    open,
    setOpen,
  };
}

function LayoutSwitcher({
  layout,
  onChange,
}: {
  layout: ModelPickerGroupLayout;
  onChange: (next: ModelPickerGroupLayout) => void;
}) {
  const activeCls =
    "cursor-pointer rounded-md bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs";
  const idleCls =
    "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
      <span>切换分组呈现形态</span>
      <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-0.5">
        <button
          type="button"
          onClick={() => onChange("tabs")}
          className={layout === "tabs" ? activeCls : idleCls}
        >
          顶部标签（Tabs）
        </button>
        <button
          type="button"
          onClick={() => onChange("sections")}
          className={layout === "sections" ? activeCls : idleCls}
        >
          同屏分区（Sections）
        </button>
      </div>
    </div>
  );
}

export function ModelPickerProviders() {
  const demo = useProvidersDemo();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-between gap-4 py-2">
      <div className="flex min-h-[520px] w-full flex-col items-center justify-start pt-2">
        <div className="flex w-full max-w-[380px] flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs">
          <div className="px-1 text-[13px] text-muted-foreground">
            跨供应商对比模型速度、质量与成本…
          </div>
          <div className="flex items-center justify-between gap-2">
            <ModelPicker
              models={PROVIDER_MODELS}
              groups={PROVIDER_GROUPS}
              groupLayout={demo.layout}
              showAllGroup
              value={demo.modelId}
              onChange={demo.setModelId}
              thinking={demo.thinking}
              onThinkingChange={demo.setThinking}
              effort={demo.effort}
              onEffortChange={demo.setEffort}
              webSearch={demo.webSearch}
              onWebSearchChange={demo.setWebSearch}
              open={demo.open}
              onOpenChange={demo.setOpen}
            />
            <button
              type="button"
              aria-label="发送消息"
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-foreground text-background transition-opacity hover:opacity-90"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <LayoutSwitcher layout={demo.layout} onChange={demo.changeLayout} />
    </div>
  );
}
