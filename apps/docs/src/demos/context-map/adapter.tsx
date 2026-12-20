"use client";

import { ContextMap } from "@matt-ui/ui";
import { toContextMapData, WINDOW_BUDGET_SNAPSHOT } from "./data";

export default function ContextMapAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[680px]">
      <ContextMap
        title="Context Budget"
        data={WINDOW_BUDGET_SNAPSHOT}
        adapter={toContextMapData}
        formatValue={(tokens) => `${Math.round(tokens / 1000)}K`}
        labels={{
          usageAria: "Context usage",
          treemapAria: "Context allocation map",
          freeLabel: "Free",
          freeKind: "Available",
          kinds: {
            system: "System",
            tools: "Tools",
            memory: "Memory",
            file: "Files",
            chat: "Chat",
            result: "Tool output",
            summary: "Summary",
          },
        }}
      />
    </div>
  );
}
