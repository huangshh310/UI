"use client";

import { ContextWindow } from "@matt-ui/ui";
import { useState } from "react";
import { CONTEXT_QUOTA_API_RESPONSE, toContextWindowData } from "./data";

export default function ContextWindowAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col gap-2">
      <ContextWindow
        title="Context Budget"
        data={CONTEXT_QUOTA_API_RESPONSE}
        adapter={toContextWindowData}
        formatValue={(v) => `${(v / 1000).toFixed(0)}k`}
        labels={{
          ofLimit: (limit) => `of ${limit} tokens`,
          freeStatus: (left) => `${left} free`,
          leftStatus: (left) => `${left} left`,
          compact: "Compact",
          action: "New session",
        }}
        onCompact={(partId) => setMessage(`已向后端发送压缩请求：${partId}`)}
        onAction={() => setMessage("已触发新建会话回调")}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
