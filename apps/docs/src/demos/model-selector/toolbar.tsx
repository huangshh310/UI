"use client";

/**
 * 示例：ModelSelector 与 Context 嵌入 PromptInput 底部工具栏，开启供应商分组与联网检索开关。
 */
import { Context, ModelSelector, PromptInput } from "@matt-ui/ui";
import { DEMO_CONTEXT_DATA, DEMO_MODELS } from "./data";

export default function ModelSelectorToolbarDemo() {
  return (
    <PromptInput
      variant="elevated"
      placeholder="模型选择器与上下文微表盘直接内聚于底部工具栏…"
      onSubmit={() => {}}
      toolbarLeft={
        <ModelSelector
          data={DEMO_MODELS}
          size="sm"
          variant="ghost"
          side="top"
          groupByProvider
          showWebSearchToggle
          defaultWebSearch
        />
      }
      toolbarRight={<Context data={DEMO_CONTEXT_DATA} size="sm" surface="subtle" />}
    />
  );
}
