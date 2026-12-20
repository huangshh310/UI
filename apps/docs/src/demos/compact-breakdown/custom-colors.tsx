"use client";

import { CompactBreakdown, type CompactBreakdownItem } from "@matt-ui/motion";

const TOKEN_USAGE: readonly CompactBreakdownItem[] = [
  { id: "prompt", label: "系统与上下文", value: 42800, color: "var(--ui-context-file)" },
  { id: "tools", label: "工具调用输出", value: 26400, color: "var(--ui-context-tool)" },
  { id: "chat", label: "对话消息", value: 19200, color: "var(--ui-trail)" },
  { id: "summary", label: "记忆摘要", value: 8600, color: "var(--ui-kept)" },
];

export default function CompactBreakdownCustomDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <CompactBreakdown
        footer={
          <span>
            窗口配额：<strong className="font-semibold text-card-foreground">128k tokens</strong>
          </span>
        }
        format={(v) => `${(v / 1000).toFixed(1)}k`}
        items={TOKEN_USAGE}
        surface="clean"
        title="模型上下文消耗"
        totalLabel="已用 Token"
      />
    </div>
  );
}
