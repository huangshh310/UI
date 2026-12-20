"use client";

import { CompactBreakdown } from "@matt-ui/motion";
import { TOKEN_USAGE } from "./data";

export default function CompactBreakdownCustomDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <CompactBreakdown
        footer={
          <span>
            窗口配额：<strong className="font-semibold text-card-foreground">128k tokens</strong>
          </span>
        }
        data={TOKEN_USAGE}
        formatValue={(v) => `${(v / 1000).toFixed(1)}k`}
        surface="clean"
        title="模型上下文消耗"
        labels={{ total: "已用 Token" }}
      />
    </div>
  );
}
