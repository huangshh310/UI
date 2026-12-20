"use client";

/**
 * 示例：ModelSelector 嵌入极简 AI Prompt 输入栏，演示多供应商切换、1-9 快捷键、
 * 蓝→星尘紫离散推理深度滑块与深度思考开关。
 */
import { ModelSelector, type ModelSelectorValue } from "@matt-ui/ui";
import { ArrowUp, Code2, Plus } from "lucide-react";
import { useState } from "react";
import { DEMO_MODELS } from "./data";

const EFFORT_ZH: Record<ModelSelectorValue["effort"], string> = {
  fast: "快速",
  balanced: "均衡",
  deep: "深度",
  xhigh: "超高",
  max: "极致",
};

const INITIAL_VAL: ModelSelectorValue = {
  modelId: "claude-sonnet-4-5",
  provider: "Anthropic",
  effort: "balanced",
  extendedThinking: true,
  webSearch: false,
};

const formatSummary = (val: ModelSelectorValue) => {
  const detail =
    val.modelId === "deepseek-v3"
      ? "固定直答模式"
      : `推理深度 ${EFFORT_ZH[val.effort]} · ${val.extendedThinking ? "已开启深度思考" : "标准思考"}`;
  return `${val.provider ?? "Custom"} · ${val.modelId} · ${detail}（打开浮层后可按 1–8 键秒切）`;
};

export default function ModelSelectorBasicDemo() {
  const [val, setVal] = useState<ModelSelectorValue>(INITIAL_VAL);

  return (
    <div className="flex min-h-[480px] w-full flex-col items-center justify-end gap-4 pb-2">
      <div className="w-full max-w-xl rounded-2xl border border-solid border-border/90 bg-card p-3.5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.12)] dark:border-white/12 dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]">
        <p className="m-0 min-h-11 text-sm text-muted-foreground/85">
          描述你要重构的模块，或让多供应商模型对比架构方案…
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-flex size-7 items-center justify-center rounded-lg border border-solid border-border/80 bg-background">
              <Plus aria-hidden="true" className="size-3.5" />
            </span>
            <span className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-foreground/85">
              <Code2 aria-hidden="true" className="size-3.5" />
              <span>代码模式</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <ModelSelector
              data={DEMO_MODELS}
              variant="ghost"
              size="sm"
              side="top"
              align="end"
              onValueChange={setVal}
            />
            <span
              aria-hidden="true"
              className="inline-flex size-7 items-center justify-center rounded-full bg-foreground text-background"
            >
              <ArrowUp className="size-3.5" />
            </span>
          </div>
        </div>
      </div>
      <p className="m-0 font-mono text-[11px] text-muted-foreground">{formatSummary(val)}</p>
    </div>
  );
}
