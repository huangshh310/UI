"use client";

/**
 * 示例：ModelSelector 三种触发器变体（pill / ghost / glass）跨供应商对比。
 */
import { ModelSelector } from "@matt-ui/ui";
import { DEMO_MODELS } from "./data";

export default function ModelSelectorVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ModelSelector
        data={DEMO_MODELS}
        variant="pill"
        defaultModelId="claude-sonnet-4-5"
        defaultEffort="balanced"
      />
      <ModelSelector
        data={DEMO_MODELS}
        variant="ghost"
        defaultModelId="gpt-5"
        defaultEffort="max"
      />
      <ModelSelector
        data={DEMO_MODELS}
        variant="glass"
        size="sm"
        defaultModelId="deepseek-r1"
        defaultEffort="deep"
      />
    </div>
  );
}
