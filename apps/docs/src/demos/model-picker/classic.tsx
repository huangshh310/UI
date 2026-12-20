"use client";

import { ModelPicker, type ModelPickerEffort } from "@matt-ui/ui";
import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { COMPOSER_MODELS } from "./data";

export default function ModelPickerClassic() {
  const [modelId, setModelId] = useState("gpt-5");
  const [thinking, setThinking] = useState(false);
  const [effort, setEffort] = useState<ModelPickerEffort>("medium");
  const [webSearch, setWebSearch] = useState(false);

  return (
    <div className="mx-auto flex min-h-[490px] w-full max-w-md flex-col items-center justify-end pb-2">
      <div className="flex w-full max-w-[360px] flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs">
        <div className="px-1 text-[13px] text-muted-foreground">输入提示词，菜单将向上展开…</div>
        <div className="flex items-center justify-between gap-2">
          <span className="px-1 text-xs text-muted-foreground">底部输入栏 · 向上右对齐</span>
          <div className="flex items-center gap-2">
            <ModelPicker
              models={COMPOSER_MODELS}
              value={modelId}
              onChange={setModelId}
              thinking={thinking}
              onThinkingChange={setThinking}
              effort={effort}
              onEffortChange={setEffort}
              webSearch={webSearch}
              onWebSearchChange={setWebSearch}
              surface="classic"
              side="top"
              align="end"
              defaultOpen
            />
            <button
              type="button"
              aria-label="发送消息"
              className="inline-flex size-7.5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-90"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
