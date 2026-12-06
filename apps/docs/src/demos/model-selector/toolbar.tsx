"use client";

/**
 * 示例：ModelSelector 与 Context 嵌入 PromptInput 底部工具栏，开启供应商分组与联网检索开关。
 */
import { Context, ModelSelector, PromptInput } from "@matt-ui/ui";

export default function ModelSelectorToolbarDemo() {
  return (
    <PromptInput
      variant="elevated"
      placeholder="模型选择器与上下文微表盘直接内聚于底部工具栏…"
      toolbarLeft={
        <ModelSelector
          size="sm"
          variant="ghost"
          side="top"
          groupByProvider
          showWebSearchToggle
          defaultWebSearch
        />
      }
      toolbarRight={<Context size="sm" surface="subtle" />}
    />
  );
}
