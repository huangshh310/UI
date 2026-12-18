"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { ModelPicker, type ModelPickerEffort, type PickerModel } from "@matt-ui/ui";
import { ArrowUp, RotateCcw } from "lucide-react";
import { useState } from "react";

const CHAT_MODELS: readonly PickerModel[] = [
  {
    id: "claude-opus",
    name: "Claude Opus",
    description: "复杂推理",
    icon: <Claude.Color size={13} />,
    speed: 2,
    quality: 5,
    cost: 5,
    latencyMs: 2100,
    pricePerM: 25,
  },
  {
    id: "gpt-5",
    name: "GPT-5",
    description: "日常主力",
    icon: <OpenAI size={13} />,
    speed: 4,
    quality: 4,
    cost: 3,
    latencyMs: 900,
    pricePerM: 15,
  },
  {
    id: "gemini-flash",
    name: "Gemini Flash",
    description: "轻量极速",
    icon: <Gemini.Color size={13} />,
    speed: 5,
    quality: 3,
    cost: 1,
    latencyMs: 400,
    pricePerM: 4,
  },
  {
    id: "auto",
    name: "Auto",
    description: "按消息自动分配",
  },
];

const EFFORT_TEXT: Record<ModelPickerEffort, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

function useBasicPickerDemo() {
  const [modelId, setModelId] = useState("claude-opus");
  const [thinking, setThinking] = useState(true);
  const [effort, setEffort] = useState<ModelPickerEffort>("high");
  const [webSearch, setWebSearch] = useState(false);
  const [open, setOpen] = useState(true);

  const currentModel = CHAT_MODELS.find((m) => m.id === modelId) ?? CHAT_MODELS[0];

  const reset = () => {
    setModelId("claude-opus");
    setThinking(true);
    setEffort("high");
    setWebSearch(false);
    setOpen(true);
  };

  return {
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
    currentModel,
    reset,
  };
}

export function ModelPickerBasic() {
  const demo = useBasicPickerDemo();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-between gap-4 py-2">
      <div className="flex min-h-[480px] w-full flex-col items-center justify-start pt-2">
        <div className="flex w-full max-w-[360px] flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs">
          <div className="px-1 text-[13px] text-muted-foreground">询问任何问题…</div>
          <div className="flex items-center justify-between gap-2">
            <ModelPicker
              models={CHAT_MODELS}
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

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <span>
          已选 {demo.currentModel?.name}
          {demo.thinking ? ` · 深度思考（${EFFORT_TEXT[demo.effort]}）` : " · 标准推理"}
          {demo.webSearch ? " · 联网搜索" : ""}
        </span>
        <button
          type="button"
          onClick={demo.reset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
