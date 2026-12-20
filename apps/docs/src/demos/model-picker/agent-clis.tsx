"use client";

import { ModelPicker, type ModelPickerEffort } from "@matt-ui/ui";
import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { AGENT_CLI_GROUPS, AGENT_CLI_MODELS } from "./data";

export default function ModelPickerAgentClis() {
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
