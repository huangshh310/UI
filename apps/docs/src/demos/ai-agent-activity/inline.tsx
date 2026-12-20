"use client";

import { AiAgentActivity } from "@matt-ui/motion";
import { INLINE_ACTIVITIES } from "./data";

export default function AiAgentActivityInlineDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiAgentActivity
        variant="ghost"
        compact
        collapsible
        showTypeBadge
        title="已执行 3 个工具步骤"
        data={INLINE_ACTIVITIES}
      />
    </div>
  );
}
